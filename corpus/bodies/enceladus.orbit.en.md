---
id: body.enceladus.orbit
type: body
title: Orbit of Enceladus
lang: en
tags:
  - enceladus
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.enceladus
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 504.2
  mass_1e24_kg: 0.000108
  density_kg_m3: 1610
  distance_from_parent_1e6_km: 0.2384
  orbital_period_days: 1.370218
  orbital_eccentricity: 0.005
  orbital_inclination_deg: 0
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 238400
    e: 0.005
    w_deg: 119.5
    M_deg: 62.785425
    i_deg: 0
    node_deg: 0
    n_deg_day: 262.731895099
    papsis_yr: 2.916
    pnode_yr: 0
    pole_ra_deg: 40.6
    pole_dec_deg: 83.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00803
    max_frac_a: 0.0146
    tier: A
  synchronous_rotation: true
  rotation_period_h: 32.885232
---

# Orbit of Enceladus

Orbit of Enceladus around Saturn from JPL mean elements (semi-major axis 238,400 km, eccentricity 0.005, period 1.370218 days, inclination 0° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.8% of the orbital radius on average (max 1.5%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
