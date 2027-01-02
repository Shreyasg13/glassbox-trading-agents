locals {
  gcp_sizes = { small = "e2-small", medium = "e2-medium", large = "e2-standard-2" }
  aws_sizes = { small = "t3.small", medium = "t3.medium", large = "t3.large" }

  startup_script = templatefile("${path.module}/templates/startup.sh.tftpl", {
    repo_url         = var.repo_url
    repo_ref         = var.repo_ref
    compose_services = var.compose_services
    image_registry   = var.image_registry
    image_tag        = var.image_tag
    docker_login_cmd = var.docker_login_cmd
    app_domain       = var.app_domain
    env_b64          = length(var.app_env) == 0 ? "" : base64encode(join("\n", [for k, v in var.app_env : "${k}=${v}"]))
  })
}

module "gcp" {
  count  = var.cloud == "gcp" ? 1 : 0
  source = "./modules/gcp_vm"

  name              = var.name
  machine_type      = coalesce(var.gcp_machine_type, local.gcp_sizes[var.size])
  disk_gb           = var.disk_gb
  running           = var.running
  startup_script    = local.startup_script
  ssh_public_key    = var.ssh_public_key
  ssh_allowed_cidrs = var.ssh_allowed_cidrs
}

module "aws" {
  count  = var.cloud == "aws" ? 1 : 0
  source = "./modules/aws_vm"

  name              = var.name
  instance_type     = coalesce(var.aws_instance_type, local.aws_sizes[var.size])
  disk_gb           = var.disk_gb
  running           = var.running
  user_data         = local.startup_script
  ssh_public_key    = var.ssh_public_key
  ssh_allowed_cidrs = var.ssh_allowed_cidrs
}

locals {
  public_ip = one(concat(module.gcp[*].public_ip, module.aws[*].public_ip))
}

# One DNS record, whichever cloud is active: switching cloud only changes the IP it points to.
resource "cloudflare_record" "api" {
  count   = var.enable_dns && var.cloud != "none" ? 1 : 0
  zone_id = var.cloudflare_zone_id
  name    = var.app_domain
  type    = "A"
  content = local.public_ip
  ttl     = 60
  proxied = false
}
