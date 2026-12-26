---
id: body.titan.orbit
type: body
title: Orbit of Titan
lang: en
tags:
  - titan
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.titan
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 5149.5
  mass_1e24_kg: 0.1345
  density_kg_m3: 1881
  distance_from_parent_1e6_km: 1.2219
  orbital_period_days: 15.945448
  orbital_eccentricity: 0.029
  orbital_inclination_deg: 0.3
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 1221900
    e: 0.029
    w_deg: 78.3
    M_deg: 214.85452
    i_deg: 0.3
    node_deg: 78.6
    n_deg_day: 22.576973746
    papsis_yr: 346.68
    pnode_yr: 687.37
    pole_ra_deg: 36.4
    pole_dec_deg: 84
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.0236
    max_frac_a: 0.0475
    tier: B
  synchronous_rotation: true
  rotation_period_h: 382.69075
---

# Orbit of Titan

Orbit of Titan around Saturn from JPL mean elements (semi-major axis 1,221,900 km, eccentricity 0.029, period 15.945448 days, inclination 0.3° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 2.4% of the orbital radius on average (max 4.8%). Accuracy: fair (under 5%). The moon is simulated as tidally locked (always facing its planet).
