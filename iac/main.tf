variable "image_tag" {
  type        = string
  description = "Git commit SHA of the published Docker image"

  validation {
    condition     = can(regex("^[0-9a-f]{40}$", var.image_tag))
    error_message = "Use a full Git commit SHA."
  }
}

variable "allowed_cidrs" {
  type        = list(string)
  description = "IPv4 networks allowed to access the application"
}

variable "availability_zone" {
  type    = string
  default = "us-west-2a"
}

data "aws_vpc" "default" {
  default = true
}

data "aws_subnet" "default" {
  vpc_id            = data.aws_vpc.default.id
  availability_zone = var.availability_zone
  default_for_az    = true
}

data "aws_ami" "amazon_linux" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-kernel-*-x86_64"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

resource "aws_security_group" "web" {
  name        = "bulletin-board-final-sg"
  description = "Allow web traffic to the bulletin board"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "HTTP access"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidrs
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "bulletin-board-final-sg"
    Project = "DevOps Final"
  }
}

resource "aws_instance" "app" {
  ami                         = data.aws_ami.amazon_linux.id
  instance_type               = "t2.micro"
  subnet_id                   = data.aws_subnet.default.id
  associate_public_ip_address = true
  vpc_security_group_ids      = [aws_security_group.web.id]
  user_data_replace_on_change = true

  metadata_options {
    http_tokens = "required"
  }

  root_block_device {
    encrypted             = true
    volume_size           = 10
    volume_type           = "gp3"
    delete_on_termination = true
  }

  user_data = <<-SCRIPT
    #!/bin/bash
    set -euxo pipefail
    dnf install -y docker
    systemctl enable --now docker
    docker pull thebayman2027/bulletin-board-final:${var.image_tag}
    docker run -d --restart unless-stopped \
      --name bulletin-board \
      --security-opt no-new-privileges \
      -p 80:8080 \
      thebayman2027/bulletin-board-final:${var.image_tag}
  SCRIPT

  tags = {
    Name    = "bulletin-board-final"
    Project = "DevOps Final"
  }
}

output "application_url" {
  description = "URL of the deployed bulletin board"
  value       = "http://${aws_instance.app.public_ip}"
}
