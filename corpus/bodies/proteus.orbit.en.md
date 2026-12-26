---
id: body.proteus.orbit
type: body
title: Orbit of Proteus
lang: en
tags:
  - proteus
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.neptune
  - body.proteus
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 416
  mass_1e24_kg: 0.00003871
  density_kg_m3: 1027
  distance_from_parent_1e6_km: 0.1177
  orbital_period_days: 1.1229
  orbital_eccentricity: 0.001
  orbital_inclination_deg: 0.6
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 117700
    e: 0.001
    w_deg: 357.2
    M_deg: 281.40878
    i_deg: 0.6
    node_deg: 355.5
    n_deg_day: 320.765635111
    papsis_yr: 6.5
    pnode_yr: -13.1
    pole_ra_deg: 299.36
    pole_dec_deg: 43.46
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.015
    max_frac_a: 0.0274
    tier: B
  synchronous_rotation: true
  rotation_period_h: 26.9496
---

# Orbit of Proteus

Orbit of Proteus around Neptune from JPL mean elements (semi-major axis 117,700 km, eccentricity 0.001, period 1.1229 days, inclination 0.6° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 1.5% of the orbital radius on average (max 2.7%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
