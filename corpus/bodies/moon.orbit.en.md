---
id: body.moon.orbit
type: body
title: Orbit of Moon
lang: en
tags:
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.earth
  - body.moon
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  sat:
    frame: ecliptic
    epoch_jd: 2451545
    a_km: 384400
    e: 0.0554
    w_deg: 318.15
    M_deg: 135.08855
    i_deg: 5.16
    node_deg: 125.08
    n_deg_day: 13.1763609435
    papsis_yr: 5.997
    pnode_yr: -18.6
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0195
    max_frac_a: 0.0362
    tier: B
  synchronous_rotation: true
  rotation_period_h: 655.728
---

# Orbit of Moon

Orbit of Moon around Earth from JPL mean elements (semi-major axis 384,400 km, eccentricity 0.0554, period 27.322 days, inclination 5.16° to the ecliptic). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 1.9% of the orbital radius on average (max 3.6%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
