# ---- the switches ----------------------------------------------------------
variable "cloud" {
  description = "Where the server lives: gcp, aws, or none (destroys the server). Change it and apply to move."
  type        = string
  default     = "gcp"
  validation {
    condition     = contains(["gcp", "aws", "none"], var.cloud)
    error_message = "cloud must be gcp, aws or none."
  }
}

variable "running" {
  description = "false stops the server (compute stops billing; disk and IP still cost) without destroying it."
  type        = bool
  default     = true
}

# ---- server ----------------------------------------------------------------
variable "name" {
  type    = string
  default = "glassbox"
}

variable "size" {
  description = "small, medium or large; mapped to a machine type per cloud."
  type        = string
  default     = "small"
  validation {
    condition     = contains(["small", "medium", "large"], var.size)
    error_message = "size must be small, medium or large."
  }
}

variable "gcp_machine_type" {
  description = "Overrides size on GCP."
  type        = string
  default     = null
}

variable "aws_instance_type" {
  description = "Overrides size on AWS."
  type        = string
  default     = null
}

variable "disk_gb" {
  type    = number
  default = 30
}

variable "ssh_public_key" {
  description = "Optional. Without it there is no SSH key on the server (GCP can still use gcloud/IAP)."
  type        = string
  default     = ""
}

variable "ssh_allowed_cidrs" {
  description = "Who may reach port 22. Empty = nobody."
  type        = list(string)
  default     = []
}

# ---- the app ---------------------------------------------------------------
variable "repo_url" {
  description = "Public repo with docker-compose.yml and deploy/ (cloned onto the server)."
  type        = string
  default     = "https://github.com/Shreyasg13/glassbox-trading-agents.git"
}

variable "repo_ref" {
  type    = string
  default = "main"
}

variable "compose_services" {
  description = "Which compose services to run. The frontend now lives on shreyashgondane.com/lab/glassbox, so the API needs only the backend and Caddy."
  type        = string
  default     = "backend caddy"
}

variable "image_registry" {
  description = "Registry path the compose file pulls backend/frontend images from."
  type        = string
  default     = "us-central1-docker.pkg.dev/project-f015cf71-9e01-4a2a-8f5/glassbox"
}

variable "image_tag" {
  type    = string
  default = "latest"
}

variable "docker_login_cmd" {
  description = "Run on the server before pulling, e.g. 'gcloud auth configure-docker us-central1-docker.pkg.dev --quiet' or an ECR/GHCR login. Empty = none."
  type        = string
  default     = ""
}

variable "app_domain" {
  description = "Public API hostname Caddy gets a certificate for, e.g. api.shreyashgondane.com."
  type        = string
  default     = "api.shreyashgondane.com"
}

variable "app_env" {
  description = "Contents of the server's .env as a map (DATABASE_URL, API keys, CORS_ALLOWED_ORIGINS, Auth0 values...). Sensitive, but it ends up in Terraform state and in the server's boot metadata: keep state private."
  type        = map(string)
  default     = {}
  sensitive   = true
}

# ---- DNS (optional, same record whatever the cloud) -------------------------
variable "enable_dns" {
  type    = bool
  default = false
}

variable "cloudflare_api_token" {
  type      = string
  default   = null
  sensitive = true
}

variable "cloudflare_zone_id" {
  type    = string
  default = ""
}

# ---- cloud settings --------------------------------------------------------
variable "gcp_project" {
  type    = string
  default = "project-f015cf71-9e01-4a2a-8f5"
}

variable "gcp_region" {
  type    = string
  default = "us-central1"
}

variable "gcp_zone" {
  type    = string
  default = "us-central1-a"
}

variable "aws_region" {
  type    = string
  default = "us-east-1"
}
