---
id: body.hyperion.orbit
type: body
title: Orbit of Hyperion
lang: en
tags:
  - hyperion
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.hyperion
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 270
  mass_1e24_kg: 0.000005551
  density_kg_m3: 539
  distance_from_parent_1e6_km: 1.4815
  orbital_period_days: 21.276658
  orbital_eccentricity: 0.105
  orbital_inclination_deg: 0.6
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 1481500
    e: 0.105
    w_deg: 214
    M_deg: 349.84168
    i_deg: 0.6
    node_deg: 87.1
    n_deg_day: 16.9198401073
    papsis_yr: -20.843
    pnode_yr: -103.05
    pole_ra_deg: 40.2
    pole_dec_deg: 83.6
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.152
    max_frac_a: 0.34
    tier: C
  synchronous_rotation: false
---

# Orbit of Hyperion

Orbit of Hyperion around Saturn from JPL mean elements (semi-major axis 1,481,500 km, eccentricity 0.105, period 21.276658 days, inclination 0.6° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 15.2% of the orbital radius on average (max 34.0%). Accuracy: low (5% or more; the orbital phase can be off by tens of degrees). Its spin is not simulated.
