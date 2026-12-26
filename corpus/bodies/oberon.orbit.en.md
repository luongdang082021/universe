---
id: body.oberon.orbit
type: body
title: Orbit of Oberon
lang: en
tags:
  - oberon
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.uranus
  - body.oberon
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1522.8
  mass_1e24_kg: 0.003076
  density_kg_m3: 1664
  distance_from_parent_1e6_km: 0.58351
  orbital_period_days: 13.463237
  orbital_eccentricity: 0.002
  orbital_inclination_deg: 0.1
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 583511
    e: 0.002
    w_deg: 132.2
    M_deg: 113.43395
    i_deg: 0.1
    node_deg: 76.8
    n_deg_day: 27.2605181151
    papsis_yr: 158.604
    pnode_yr: 192.798
    pole_ra_deg: 257.311
    pole_dec_deg: -15.175
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00395
    max_frac_a: 0.00784
    tier: A
  synchronous_rotation: true
  rotation_period_h: 323.11769
---

# Orbit of Oberon

Orbit of Oberon around Uranus from JPL mean elements (semi-major axis 583,511 km, eccentricity 0.002, period 13.463237 days, inclination 0.1° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.4% of the orbital radius on average (max 0.8%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
