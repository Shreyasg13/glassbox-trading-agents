# GlassBox server in one command (GCP or AWS)

One small Debian 12 VM runs the API (`backend` + `caddy` from `docker-compose.yml`). The frontend is static and lives on shreyashgondane.com/lab/glassbox, and the database is Neon, so the VM holds nothing you cannot rebuild.

## Run it

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars   # fill in app_env, app_domain, cloud
terraform init
terraform apply
```

`terraform output public_ip` is the address to point `api.<domain>` at. Set `enable_dns = true` with a Cloudflare zone id and token and Terraform creates that record for you.

## The switches

| You want | Change in `terraform.tfvars`, then `terraform apply` |
|---|---|
| Turn it off, keep it | `running = false` (compute billing stops; disk and IP still cost a little) |
| Turn it back on | `running = true` |
| Delete the server | `cloud = "none"` (the DNS record goes too) |
| Move GCP to AWS | `cloud = "aws"` (builds the new server, removes the old one, and moves the DNS record) |
| Bigger or smaller | `size = "small" / "medium" / "large"`, or set `gcp_machine_type` / `aws_instance_type` |

Before moving cloud, back up anything you want from the old disk. The database is external and is not touched.

## How the server boots

`templates/startup.sh.tftpl` installs Docker, clones `repo_url` at `repo_ref`, writes `.env` from `app_env` (plus `APP_DOMAIN`, `REGISTRY`, `IMAGE_TAG`), runs `docker_login_cmd`, then `docker compose up -d backend caddy`. It logs to `/var/log/glassbox-startup.log`. It is safe to re-run.

- **Update to a new image:** ssh in and run `cd /opt/glassbox && deploy/deploy.sh <tag>` (existing script, rollback included). Changing `image_tag` here does not redeploy a running server on purpose, so a tfvars edit cannot replace your disk.
- **Images:** the compose file pulls from `image_registry`. On GCP the VM has a service account and `docker_login_cmd = "gcloud auth configure-docker ..."` works. On AWS use an ECR or GHCR login in `docker_login_cmd`, or move the images to a registry both clouds can read.

## Things to know

- **Secrets:** `app_env` is sensitive in Terraform output, but it is stored in `terraform.tfstate` and in the server's boot metadata. Keep the state file private (it is git-ignored). Leave `app_env` empty to skip this and copy `/opt/glassbox/.env` onto the server yourself.
- **SSH:** closed unless you set `ssh_allowed_cidrs`. On GCP, `gcloud compute ssh` also works.
- **AWS:** the Elastic IP is billed while the server is stopped. AWS needs credentials in the environment before `plan`.
- **If `terraform init` resets connections** (seen on a Windows machine with IPv6), download the three provider zips with `curl -4`, unpack them into a folder laid out like a registry mirror, and run `terraform init -plugin-dir=<folder>`.

## What has been checked

`terraform validate` passes. `plan` was run for `cloud = none` (no resources), `cloud = gcp` (address, firewall, instance), and GCP stopped with DNS on (adds the Cloudflare record, sets `desired_status = TERMINATED`). `plan` for AWS needs real credentials and was not run. Nothing has been applied.
