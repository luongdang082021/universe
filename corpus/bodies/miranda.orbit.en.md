---
id: body.miranda.orbit
type: body
title: Orbit of Miranda
lang: en
tags:
  - miranda
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.uranus
  - body.miranda
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 471.6
  mass_1e24_kg: 0.00006443
  density_kg_m3: 1178
  distance_from_parent_1e6_km: 0.12985
  orbital_period_days: 1.413479
  orbital_eccentricity: 0.001
  orbital_inclination_deg: 4.4
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 129846
    e: 0.001
    w_deg: 154.8
    M_deg: 315.45354
    i_deg: 4.4
    node_deg: 100.9
    n_deg_day: 254.109363939
    papsis_yr: -8.939
    pnode_yr: 17.787
    pole_ra_deg: 257.311
    pole_dec_deg: -15.175
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0272
    max_frac_a: 0.038
    tier: B
  synchronous_rotation: true
  rotation_period_h: 33.923496
---

# Orbit of Miranda

Orbit of Miranda around Uranus from JPL mean elements (semi-major axis 129,846 km, eccentricity 0.001, period 1.413479 days, inclination 4.4° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 2.7% of the orbital radius on average (max 3.8%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
