terraform {
  required_version = ">= 1.5"
  required_providers {
    google     = { source = "hashicorp/google", version = "~> 6.0" }
    aws        = { source = "hashicorp/aws", version = "~> 5.0" }
    cloudflare = { source = "cloudflare/cloudflare", version = "~> 4.40" }
  }
}

# Unused providers stay inert: with cloud = "none" or the other cloud, no resource touches them.
provider "google" {
  project = var.gcp_project
  region  = var.gcp_region
  zone    = var.gcp_zone
}

provider "aws" {
  region                      = var.aws_region
  skip_credentials_validation = true
  skip_requesting_account_id  = true
  skip_metadata_api_check     = true
}

# The provider insists on a token even when unused, so DNS-off runs get a placeholder.
# With enable_dns = true it uses var.cloudflare_api_token, or CLOUDFLARE_API_TOKEN from the environment when that is null.
provider "cloudflare" {
  api_token = var.enable_dns ? var.cloudflare_api_token : "0000000000000000000000000000000000000000"
}
