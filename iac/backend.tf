terraform {
  backend "s3" {
    key          = "final-project/terraform.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}
