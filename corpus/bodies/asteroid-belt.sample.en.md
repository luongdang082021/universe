---
id: body.asteroid-belt.sample
type: body
title: Main-belt asteroid sample
lang: en
tags:
  - asteroid
  - belt
  - sample
  - sbdb
  - tiểu hành tinh
updated: 2026-12-27
generated: true
kind: region
links:
  - body.asteroid-belt
source:
  - name: NASA/JPL Small-Body Database (SBDB) API
    url: https://ssd-api.jpl.nasa.gov/doc/sbdb.html
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech)
data:
  count: 1500
  epoch_jd: 2461200.5
  columns:
    - a_au
    - e
    - i_deg
    - node_deg
    - arg_perihelion_deg
    - mean_anomaly_deg
  file: sources/jpl-sbdb/main-belt-sample.json
---

# Main-belt asteroid sample

1500 asteroids with semi-major axis between 2.1 and 3.3 au from JPL SBDB (the lowest-numbered objects in that range), orbital elements at reference epoch JD 2461200.5. Used to draw the asteroid belt from real positions. This is a sample, not the whole belt (over a million objects).
