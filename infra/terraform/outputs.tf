output "cloud" {
  value = var.cloud
}

output "public_ip" {
  description = "Point api.<your domain> here (done for you when enable_dns = true)."
  value       = local.public_ip
}

output "ssh_hint" {
  value = one(concat(module.gcp[*].ssh_hint, module.aws[*].ssh_hint))
}

output "boot_log" {
  description = "On the server: where the boot script logs to."
  value       = "/var/log/glassbox-startup.log"
}
