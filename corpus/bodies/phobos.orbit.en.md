---
id: body.phobos.orbit
type: body
title: Orbit of Phobos
lang: en
tags:
  - phobos
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.mars
  - body.phobos
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 22.16
  mass_1e24_kg: 1.062e-8
  density_kg_m3: 1872
  distance_from_parent_1e6_km: 0.009375
  orbital_period_days: 0.3187
  orbital_eccentricity: 0.015
  orbital_inclination_deg: 1.1
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 9375
    e: 0.015
    w_deg: 216.3
    M_deg: 144.11685
    i_deg: 1.1
    node_deg: 169.2
    n_deg_day: 1130.04493431
    papsis_yr: -1.1
    pnode_yr: -2.3
    pole_ra_deg: 317.7
    pole_dec_deg: 52.9
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0375
    max_frac_a: 0.0614
    tier: B
  synchronous_rotation: true
  rotation_period_h: 7.6488
---

# Orbit of Phobos

Orbit of Phobos around Mars from JPL mean elements (semi-major axis 9,375 km, eccentricity 0.015, period 0.3187 days, inclination 1.1° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 3.8% of the orbital radius on average (max 6.1%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
