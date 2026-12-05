variable "name" { type = string }
variable "instance_type" { type = string }
variable "disk_gb" { type = number }
variable "running" { type = bool }
variable "user_data" {
  type      = string
  sensitive = true
}
variable "ssh_public_key" { type = string }
variable "ssh_allowed_cidrs" { type = list(string) }

data "aws_vpc" "default" {
  default = true
}

# Official Debian 12 image, same OS as the GCP module so one boot script serves both.
data "aws_ami" "debian" {
  most_recent = true
  owners      = ["136693071363"]
  filter {
    name   = "name"
    values = ["debian-12-amd64-*"]
  }
}

resource "aws_security_group" "vm" {
  name        = "${var.name}-vm"
  description = "GlassBox API: web in, everything out"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  dynamic "ingress" {
    for_each = length(var.ssh_allowed_cidrs) > 0 ? [1] : []
    content {
      from_port   = 22
      to_port     = 22
      protocol    = "tcp"
      cidr_blocks = var.ssh_allowed_cidrs
    }
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_key_pair" "deploy" {
  count      = var.ssh_public_key == "" ? 0 : 1
  key_name   = "${var.name}-deploy"
  public_key = var.ssh_public_key
}

resource "aws_instance" "vm" {
  ami                    = data.aws_ami.debian.id
  instance_type          = var.instance_type
  key_name               = one(aws_key_pair.deploy[*].key_name)
  vpc_security_group_ids = [aws_security_group.vm.id]
  user_data              = var.user_data

  root_block_device {
    volume_size = var.disk_gb
    volume_type = "gp3"
  }

  lifecycle {
    # A newer AMI or edited boot script must never replace the server (and its disk) by surprise.
    ignore_changes = [ami, user_data]
  }
}

resource "aws_eip" "ip" {
  domain   = "vpc"
  instance = aws_instance.vm.id
}

resource "aws_ec2_instance_state" "state" {
  instance_id = aws_instance.vm.id
  state       = var.running ? "running" : "stopped"
}

output "public_ip" { value = aws_eip.ip.public_ip }
output "ssh_hint" { value = "ssh admin@${aws_eip.ip.public_ip}" }
