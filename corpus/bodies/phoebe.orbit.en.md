---
id: body.phoebe.orbit
type: body
title: Orbit of Phoebe
lang: en
tags:
  - phoebe
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.phoebe
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 213
  mass_1e24_kg: 0.000008312
  density_kg_m3: 1643
  distance_from_parent_1e6_km: 12.929
  orbital_period_days: 550.30391
  orbital_eccentricity: 0.164
  orbital_inclination_deg: 175.2
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 12929400
    e: 0.164
    w_deg: 240.3
    M_deg: 107.04981
    i_deg: 175.2
    node_deg: 192.7
    n_deg_day: 0.648196952293
    papsis_yr: 468.321
    pnode_yr: -329.548
    pole_ra_deg: 276
    pole_dec_deg: 67.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.147
    max_frac_a: 0.286
    tier: C
  synchronous_rotation: false
---

# Orbit of Phoebe

Orbit of Phoebe around Saturn from JPL mean elements (semi-major axis 12,929,400 km, eccentricity 0.164, period 550.30391 days, inclination 175.2° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 14.7% of the orbital radius on average (max 28.6%). Accuracy: low (5% or more; the orbital phase can be off by tens of degrees). Its spin is not simulated.
