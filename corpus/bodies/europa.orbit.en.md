---
id: body.europa.orbit
type: body
title: Orbit of Europa
lang: en
tags:
  - europa
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.jupiter
  - body.europa
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 3121.6
  mass_1e24_kg: 0.04799
  density_kg_m3: 3013
  distance_from_parent_1e6_km: 0.6711
  orbital_period_days: 3.525463
  orbital_eccentricity: 0.009
  orbital_inclination_deg: 0.5
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 671100
    e: 0.009
    w_deg: 45
    M_deg: 300.46017
    i_deg: 0.5
    node_deg: 184
    n_deg_day: 102.574724661
    papsis_yr: -1.394
    pnode_yr: -30.202
    pole_ra_deg: 268.1
    pole_dec_deg: 64.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00135
    max_frac_a: 0.00328
    tier: A
  synchronous_rotation: true
  rotation_period_h: 84.611112
---

# Orbit of Europa

Orbit of Europa around Jupiter from JPL mean elements (semi-major axis 671,100 km, eccentricity 0.009, period 3.525463 days, inclination 0.5° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.1% of the orbital radius on average (max 0.3%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
