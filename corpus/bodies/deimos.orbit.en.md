---
id: body.deimos.orbit
type: body
title: Orbit of Deimos
lang: en
tags:
  - deimos
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.mars
  - body.deimos
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 12.4
  mass_1e24_kg: 1.441e-9
  density_kg_m3: 1471
  distance_from_parent_1e6_km: 0.023457
  orbital_period_days: 1.2625
  orbital_eccentricity: 0
  orbital_inclination_deg: 1.8
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 23457
    e: 0
    w_deg: 0
    M_deg: 205.42033
    i_deg: 1.8
    node_deg: 54.3
    n_deg_day: 285.161858539
    papsis_yr: 0
    pnode_yr: -56.2
    pole_ra_deg: 316.6
    pole_dec_deg: 53.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00315
    max_frac_a: 0.00624
    tier: A
  synchronous_rotation: true
  rotation_period_h: 30.3
---

# Orbit of Deimos

Orbit of Deimos around Mars from JPL mean elements (semi-major axis 23,457 km, eccentricity 0, period 1.2625 days, inclination 1.8° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.3% of the orbital radius on average (max 0.6%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
