$urls = @{
    "desktop_checkout.html" = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzFmYjk4MTk5YzQwZTRiNjViNGNiZjkzMzNkNWIxYWUwEgsSBxDV3t26yh0YAZIBIwoKcHJvamVjdF9pZBIVQhM0OTgxNDIyOTIzMzg4Mjc5MTIz&filename=&opi=89354086"
    "desktop_home.html" = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzFlOTU5MmJmNTNjMjQwMzY4NGYzZDdiNTMxOGE1NDAzEgsSBxDV3t26yh0YAZIBIwoKcHJvamVjdF9pZBIVQhM0OTgxNDIyOTIzMzg4Mjc5MTIz&filename=&opi=89354086"
    "mobile_home.html" = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzY1YWZlYjcyOWQxNjQzMTlhMWE4Y2E1NWYyYmQ4ODhlEgsSBxDV3t26yh0YAZIBIwoKcHJvamVjdF9pZBIVQhM0OTgxNDIyOTIzMzg4Mjc5MTIz&filename=&opi=89354086"
    "mobile_product_detail.html" = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2U3ODZiZTM1NGM3NjRiOGQ5N2U0Y2Y3MWIzYThmZTg2EgsSBxDV3t26yh0YAZIBIwoKcHJvamVjdF9pZBIVQhM0OTgxNDIyOTIzMzg4Mjc5MTIz&filename=&opi=89354086"
}

foreach ($file in $urls.Keys) {
    $url = $urls[$file]
    Write-Host "Downloading $file..."
    Invoke-WebRequest -Uri $url -OutFile $file
    Write-Host "Done: $file ($(Get-Item $file).Length bytes)"
}
