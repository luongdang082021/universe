---
id: body.iapetus.orbit
type: body
title: Orbit of Iapetus
lang: en
tags:
  - iapetus
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.iapetus
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1468.6
  mass_1e24_kg: 0.001806
  density_kg_m3: 1089
  distance_from_parent_1e6_km: 3.5617
  orbital_period_days: 79.331002
  orbital_eccentricity: 0.028
  orbital_inclination_deg: 7.6
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 3561700
    e: 0.028
    w_deg: 254.5
    M_deg: 219.33019
    i_deg: 7.6
    node_deg: 86.5
    n_deg_day: 4.53794682898
    papsis_yr: 1662.9
    pnode_yr: -3130.3
    pole_ra_deg: 288.7
    pole_dec_deg: 78.9
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0207
    max_frac_a: 0.0281
    tier: B
  synchronous_rotation: true
  rotation_period_h: 1903.944
---

# Orbit of Iapetus

Orbit of Iapetus around Saturn from JPL mean elements (semi-major axis 3,561,700 km, eccentricity 0.028, period 79.331002 days, inclination 7.6° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 2.1% of the orbital radius on average (max 2.8%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
