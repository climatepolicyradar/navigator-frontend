"""The S3 bucket that hosts storybook.climatepolicyradar.org."""

import json

import pulumi
import pulumi_aws as aws

storybook_climatepolicyradar_org = aws.s3.Bucket(
    "storybook.climatepolicyradar.org",
    bucket="storybook.climatepolicyradar.org",
    opts=pulumi.ResourceOptions(protect=True),
)

storybook_website_config = aws.s3.BucketWebsiteConfigurationV2(
    "storybook-website-config",
    bucket=storybook_climatepolicyradar_org.id,
    index_document={
        "suffix": "index.html",
    },
)

storybook_bucket_policy = aws.s3.BucketPolicy(
    "storybook-bucket-policy",
    bucket=storybook_climatepolicyradar_org.id,
    policy=json.dumps(
        {
            "Version": "2012-10-17",
            "Statement": [
                {
                    "Sid": "PublicReadGetObject",
                    "Effect": "Allow",
                    "Principal": "*",
                    "Action": "s3:GetObject",
                    "Resource": "arn:aws:s3:::storybook.climatepolicyradar.org/*",
                }
            ],
        }
    ),
)
