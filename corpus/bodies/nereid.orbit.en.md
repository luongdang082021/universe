---
id: body.nereid.orbit
type: body
title: Orbit of Nereid
lang: en
tags:
  - nereid
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.neptune
  - body.nereid
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 340
  mass_1e24_kg: 0
  distance_from_parent_1e6_km: 5.5139
  orbital_period_days: 360.13304
  orbital_eccentricity: 0.751
  orbital_inclination_deg: 5.1
  sat:
    frame: ecliptic
    epoch_jd: 2458849.5
    a_km: 5513900
    e: 0.751
    w_deg: 296.8
    M_deg: 318.23978
    i_deg: 5.1
    node_deg: 319.5
    n_deg_day: 0.999714857571
    papsis_yr: -7990.43
    pnode_yr: 9426.33
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.00835
    max_frac_a: 0.0164
    tier: A
  synchronous_rotation: false
---

# Orbit of Nereid

Orbit of Nereid around Neptune from JPL mean elements (semi-major axis 5,513,900 km, eccentricity 0.751, period 360.133039 days, inclination 5.1° to the ecliptic). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.8% of the orbital radius on average (max 1.6%). Accuracy: good (RMS error under 1% of the orbital radius). Its spin is not simulated.
