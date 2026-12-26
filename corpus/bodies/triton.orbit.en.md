---
id: body.triton.orbit
type: body
title: Orbit of Triton
lang: en
tags:
  - triton
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.neptune
  - body.triton
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 2705.2
  mass_1e24_kg: 0.0214
  density_kg_m3: 2065
  distance_from_parent_1e6_km: 0.3548
  orbital_period_days: 5.8792
  orbital_eccentricity: 0
  orbital_inclination_deg: 157.3
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 354800
    e: 0
    w_deg: 0
    M_deg: 58.443371
    i_deg: 157.3
    node_deg: 177.7
    n_deg_day: 61.2605355176
    papsis_yr: -385.829
    pnode_yr: 598.8
    pole_ra_deg: 299.36
    pole_dec_deg: 43.46
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0119
    max_frac_a: 0.0257
    tier: B
  synchronous_rotation: true
  rotation_period_h: 141.1008
---

# Orbit of Triton

Orbit of Triton around Neptune from JPL mean elements (semi-major axis 354,800 km, eccentricity 0, period 5.8792 days, inclination 157.3° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 1.2% of the orbital radius on average (max 2.6%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
