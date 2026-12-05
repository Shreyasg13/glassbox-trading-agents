variable "name" { type = string }
variable "machine_type" { type = string }
variable "disk_gb" { type = number }
variable "running" { type = bool }
variable "startup_script" {
  type      = string
  sensitive = true
}
variable "ssh_public_key" { type = string }
variable "ssh_allowed_cidrs" { type = list(string) }

resource "google_compute_address" "ip" {
  name = "${var.name}-ip"
}

resource "google_compute_firewall" "web" {
  name          = "${var.name}-web"
  network       = "default"
  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["${var.name}-vm"]
  allow {
    protocol = "tcp"
    ports    = ["80", "443"]
  }
}

resource "google_compute_firewall" "ssh" {
  count         = length(var.ssh_allowed_cidrs) > 0 ? 1 : 0
  name          = "${var.name}-ssh"
  network       = "default"
  source_ranges = var.ssh_allowed_cidrs
  target_tags   = ["${var.name}-vm"]
  allow {
    protocol = "tcp"
    ports    = ["22"]
  }
}

resource "google_compute_instance" "vm" {
  name                      = var.name
  machine_type              = var.machine_type
  tags                      = ["${var.name}-vm"]
  desired_status            = var.running ? "RUNNING" : "TERMINATED"
  allow_stopping_for_update = true

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
      size  = var.disk_gb
      type  = "pd-standard"
    }
  }

  network_interface {
    network = "default"
    access_config {
      nat_ip = google_compute_address.ip.address
    }
  }

  # Lets the server pull from Artifact Registry with `gcloud auth configure-docker`.
  service_account {
    scopes = ["cloud-platform"]
  }

  metadata = merge(
    { startup-script = var.startup_script },
    var.ssh_public_key == "" ? {} : { ssh-keys = "deploy:${var.ssh_public_key}" },
  )

  lifecycle {
    # Re-running the boot script is a deploy (ssh in or reboot), not a reason to replace the disk.
    ignore_changes = [boot_disk[0].initialize_params[0].image]
  }
}

output "public_ip" { value = google_compute_address.ip.address }
output "ssh_hint" {
  value = "gcloud compute ssh ${google_compute_instance.vm.name} --zone ${google_compute_instance.vm.zone}"
}
