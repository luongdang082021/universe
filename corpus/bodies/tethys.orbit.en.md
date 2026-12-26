---
id: body.tethys.orbit
type: body
title: Orbit of Tethys
lang: en
tags:
  - tethys
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.tethys
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 1062.2
  mass_1e24_kg: 0.0006175
  density_kg_m3: 984
  distance_from_parent_1e6_km: 0.295
  orbital_period_days: 1.887802
  orbital_eccentricity: 0.001
  orbital_inclination_deg: 1.1
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 295000
    e: 0.001
    w_deg: 335.3
    M_deg: 300.67703
    i_deg: 1.1
    node_deg: 273
    n_deg_day: 190.697928129
    papsis_yr: 0.005
    pnode_yr: -4.982
    pole_ra_deg: 40.6
    pole_dec_deg: 83.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0193
    max_frac_a: 0.0356
    tier: B
  synchronous_rotation: true
  rotation_period_h: 45.307248
---

# Orbit of Tethys

Orbit of Tethys around Saturn from JPL mean elements (semi-major axis 295,000 km, eccentricity 0.001, period 1.887802 days, inclination 1.1° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 1.9% of the orbital radius on average (max 3.6%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
