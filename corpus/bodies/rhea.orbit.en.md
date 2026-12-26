---
id: body.rhea.orbit
type: body
title: Orbit of Rhea
lang: en
tags:
  - rhea
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.rhea
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1527
  mass_1e24_kg: 0.002306
  density_kg_m3: 1237
  distance_from_parent_1e6_km: 0.5272
  orbital_period_days: 4.517503
  orbital_eccentricity: 0.001
  orbital_inclination_deg: 0.3
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 527200
    e: 0.001
    w_deg: 44.3
    M_deg: 234.16449
    i_deg: 0.3
    node_deg: 133.7
    n_deg_day: 79.6900460397
    papsis_yr: -33.939
    pnode_yr: 35.775
    pole_ra_deg: 40.6
    pole_dec_deg: 83.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00562
    max_frac_a: 0.0113
    tier: A
  synchronous_rotation: true
  rotation_period_h: 108.42007
---

# Orbit of Rhea

Orbit of Rhea around Saturn from JPL mean elements (semi-major axis 527,200 km, eccentricity 0.001, period 4.517503 days, inclination 0.3° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.6% of the orbital radius on average (max 1.1%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
