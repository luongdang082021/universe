---
id: body.callisto.orbit
type: body
title: Orbit of Callisto
lang: en
tags:
  - callisto
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.jupiter
  - body.callisto
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 4820.6
  mass_1e24_kg: 0.1076
  density_kg_m3: 1834
  distance_from_parent_1e6_km: 1.8827
  orbital_period_days: 16.69044
  orbital_eccentricity: 0.007
  orbital_inclination_deg: 0.3
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 1882700
    e: 0.007
    w_deg: 43.8
    M_deg: 87.499057
    i_deg: 0.3
    node_deg: 309.1
    n_deg_day: 21.5710721577
    papsis_yr: 277.921
    pnode_yr: -577.264
    pole_ra_deg: 268.7
    pole_dec_deg: 64.8
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00133
    max_frac_a: 0.00187
    tier: A
  synchronous_rotation: true
  rotation_period_h: 400.57056
---

# Orbit of Callisto

Orbit of Callisto around Jupiter from JPL mean elements (semi-major axis 1,882,700 km, eccentricity 0.007, period 16.69044 days, inclination 0.3° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.1% of the orbital radius on average (max 0.2%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
