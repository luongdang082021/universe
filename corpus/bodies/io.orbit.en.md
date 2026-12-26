---
id: body.io.orbit
type: body
title: Orbit of Io
lang: en
tags:
  - io
  - moon
  - orbit
  - jpl
  - satellite
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.jupiter
  - body.io
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 3643
  mass_1e24_kg: 0.0893
  density_kg_m3: 3528
  distance_from_parent_1e6_km: 0.4218
  orbital_period_days: 1.762732
  orbital_eccentricity: 0.004
  orbital_inclination_deg: 0
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 421800
    e: 0.004
    w_deg: 49.1
    M_deg: 285.8087
    i_deg: 0
    node_deg: 0
    n_deg_day: 204.688958236
    papsis_yr: -1.333
    pnode_yr: 0
    pole_ra_deg: 268.1
    pole_dec_deg: 64.5
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.000598
    max_frac_a: 0.00101
    tier: A
  synchronous_rotation: true
  rotation_period_h: 42.305568
---

# Orbit of Io

Orbit of Io around Jupiter from JPL mean elements (semi-major axis 421,800 km, eccentricity 0.004, period 1.762732 days, inclination 0° to the planet's Laplace/equatorial plane). Mean elements describe the shape and orientation of the orbit only; JPL warns they are not for ephemeris computation. Positions in the simulation are therefore tuned (mean motion and precession) against Horizons for 2000-2050 and deviate by 0.1% of the orbital radius on average (max 0.1%). Accuracy: good (RMS error under 1% of the orbital radius). The moon is simulated as tidally locked (always facing its planet).
