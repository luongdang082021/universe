---
id: body.hyperion.orbit
type: body
title: Quỹ đạo của Hyperion
lang: vi
tags:
  - hyperion
  - moon
  - orbit
  - jpl
  - mặt trăng
updated: 2026-12-27
generated: true
kind: moon
links:
  - body.saturn
  - body.hyperion
source:
  - name: "NASA/JPL Solar System Dynamics: Planetary Satellite Mean Elements and
      Physical Parameters"
    url: https://ssd.jpl.nasa.gov/sats/elem/
    retrieved: 2026-12-27
license: Public domain (NASA/JPL-Caltech). Mean elements fitted to JPL Horizons
  (2000-2050).
data:
  diameter_km: 270
  mass_1e24_kg: 0.000005551
  density_kg_m3: 539
  distance_from_parent_1e6_km: 1.4815
  orbital_period_days: 21.276658
  orbital_eccentricity: 0.105
  orbital_inclination_deg: 0.6
  sat:
    frame: laplace
    epoch_jd: 2451545
    a_km: 1481500
    e: 0.105
    w_deg: 214
    M_deg: 349.84168
    i_deg: 0.6
    node_deg: 87.1
    n_deg_day: 16.9198401073
    papsis_yr: -20.843
    pnode_yr: -103.05
    pole_ra_deg: 40.2
    pole_dec_deg: 83.6
  sat_fit:
    span: 2000-2050
    rms_frac_a: 0.152
    max_frac_a: 0.34
    tier: C
  synchronous_rotation: false
---

# Quỹ đạo của Hyperion

Quỹ đạo của Hyperion quanh Sao Thổ theo yếu tố trung bình của JPL (bán trục lớn 1,481,500 km, độ lệch tâm 0.105, chu kỳ 21.276658 ngày, độ nghiêng 0.6° so với mặt phẳng Laplace/xích đạo của hành tinh). Yếu tố trung bình chỉ mô tả hình dạng và hướng quỹ đạo, JPL cảnh báo không dùng để tính lịch thiên văn: vị trí trong mô phỏng được hiệu chỉnh (tốc độ góc trung bình và tiến động) so với Horizons trong giai đoạn 2000-2050 và lệch trung bình 15.2% bán kính quỹ đạo (tối đa 34.0%). Độ chính xác: thấp (từ 5% trở lên, pha quỹ đạo có thể lệch hàng chục độ). Chuyển động tự quay không được mô phỏng.
