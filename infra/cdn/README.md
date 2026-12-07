# `cdn`

The CloudFront distribution behind each environment's `cdn` hostname, with its
origin access control and certificate. It serves the environment's document
cache bucket. One stack per environment.

The apps' own CloudFront distributions are in the main `infra` project, not
here.

| Stack        | Bucket                            | Hostname                                      |
| ------------ | --------------------------------- | --------------------------------------------- |
| `sandbox`    | `cpr-sandbox-document-cache-test` | `sandbox-test-cdn.dev.climatepolicyradar.org` |
| `staging`    | `cpr-staging-document-cache`      | `cdn.dev.climatepolicyradar.org`              |
| `production` | `cpr-production-document-cache`   | `cdn.climatepolicyradar.org`                  |

`sandbox-test-cdn.dev` serves the PDFs that `navigator-data-pipeline`'s
scheduled integration tests download.

## Moving a hostname here from the `cpr` account

These distributions replace ones made by hand in the `cpr` account (FUS-985).
CloudFront only lets one distribution hold a hostname, and moving one between
accounts with `associate-alias` means disabling the old distribution first. To
move a hostname with no downtime, use a wildcard instead
([AWS guide](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/alternate-domain-names-move-options.html)):

1. **Wildcard.** Deploy with `aliases` set to the wildcard that covers the
   hostname, such as `*.dev.climatepolicyradar.org`. The first `pulumi up` waits
   for the certificate: add the validation CNAME (from
   `aws acm describe-certificate` in us-east-1) to the `climatepolicyradar.org`
   zone while it waits.
2. **Test.** Request a known object with the hostname as the `Host` header
   against the new distribution's `cloudfront.net` name. The wildcard matches
   it.
3. **Repoint DNS.** Point the hostname's CNAME at the new distribution. The old
   distribution still serves it, because it still holds the exact name.
4. **Release.** Remove the hostname from the old distribution. Requests now fall
   through to the wildcard here.
5. **Claim.** Set `aliases` to the exact hostname, which also drops the wildcard
   so another environment can use it.

To roll back after step 4, add the hostname back to the old distribution, which
stays enabled until the move has settled, and point the CNAME back.
