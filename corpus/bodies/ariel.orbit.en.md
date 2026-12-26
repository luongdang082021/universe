---
id: body.ariel.orbit
type: body
title: Orbit of Ariel
lang: en
tags:
  - ariel
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.uranus
  - body.ariel
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1157.8
  mass_1e24_kg: 0.001251
  density_kg_m3: 1539
  distance_from_parent_1e6_km: 0.19093
  orbital_period_days: 2.520379
  orbital_eccentricity: 0.001
  orbital_inclination_deg: 0
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 190929
    e: 0.001
    w_deg: 9.6
    M_deg: 57.221473
    i_deg: 0
    node_deg: 0
    n_deg_day: 142.764360194
    papsis_yr: -28.901
    pnode_yr: 0
    pole_ra_deg: 257.311
    pole_dec_deg: -15.175
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00201
    max_frac_a: 0.00366
    tier: A
  synchronous_rotation: true
  rotation_period_h: 60.489096
---

# Orbit of Ariel

Orbit of Ariel around Uranus from JPL mean elements (semi-major axis 190,929 km, eccentricity 0.001, period 2.520379 days, inclination 0° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.2% of the orbital radius on average (max 0.4%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
