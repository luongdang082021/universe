---
id: body.ganymede.orbit
type: body
title: Orbit of Ganymede
lang: en
tags:
  - ganymede
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.jupiter
  - body.ganymede
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 5262.4
  mass_1e24_kg: 0.1481
  density_kg_m3: 1942
  distance_from_parent_1e6_km: 1.0704
  orbital_period_days: 7.155588
  orbital_eccentricity: 0.001
  orbital_inclination_deg: 0.2
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 1070400
    e: 0.001
    w_deg: 198.3
    M_deg: 324.84377
    i_deg: 0.2
    node_deg: 58.5
    n_deg_day: 50.3176076325
    papsis_yr: 68.301
    pnode_yr: -137.812
    pole_ra_deg: 268.2
    pole_dec_deg: 64.6
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00217
    max_frac_a: 0.0041
    tier: A
  synchronous_rotation: true
  rotation_period_h: 171.73411
---

# Orbit of Ganymede

Orbit of Ganymede around Jupiter from JPL mean elements (semi-major axis 1,070,400 km, eccentricity 0.001, period 7.155588 days, inclination 0.2° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.2% of the orbital radius on average (max 0.4%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
