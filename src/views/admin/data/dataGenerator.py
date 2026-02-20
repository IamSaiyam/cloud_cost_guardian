import json
import random
from datetime import datetime, timedelta

random.seed(42)  # deterministic for demo; remove for more randomness

start_date = datetime(2026, 1, 1)
end_date   = datetime(2026, 2, 28)

# demo baseline
base_cost = 18000

# Sale / campaign days (DO NOT CHANGE)
SALE_DAYS = {
    "2026-01-15", "2026-01-26",
    "2026-02-07", "2026-02-08",
    "2026-02-09", "2026-02-10",
    "2026-02-11", "2026-02-12",
    "2026-02-13", "2026-02-14",
}

# preserved anomalies (keep these important markers)
anomaly_map = {
    "2026-01-07": {"type":"underutilized","score":0.72},
    "2026-01-21": {"type":"cost_spike","score":0.92},
    "2026-01-28": {"type":"cost_spike","score":0.85},
    "2026-02-03": {"type":"underutilized","score":0.68},
    "2026-02-10": {"type":"cost_spike","score":0.88},
    "2026-02-25": {"type":"cost_spike","score":0.90}
}

# ---------- helpers ----------
def weekday_multiplier(date):
    if date.weekday() < 5:
        return random.uniform(1.0, 1.15)
    return random.uniform(0.75, 0.9)

def sale_multiplier(date):
    if date.strftime("%Y-%m-%d") in SALE_DAYS:
        return random.uniform(1.3, 1.6)
    return 1.0

def noise():
    return random.uniform(-400, 600)

def savings_ratio():
    # sometimes already near-optimal, otherwise meaningful savings
    if random.random() < 0.15:
        return random.uniform(0.0, 0.05)
    return random.uniform(0.10, 0.35)

# ---------- core timeseries ----------
timeseries = []
d = start_date

while d <= end_date:
    actual = (
        base_cost
        * weekday_multiplier(d)
        * sale_multiplier(d)
        + noise()
    )
    actual = max(actual, base_cost * 0.7)

    save_ratio = savings_ratio()
    optimized = actual * (1 - save_ratio)

    entry = {
        "date": d.strftime("%Y-%m-%d"),
        "actual_cost": round(actual, 2),
        "optimized_cost": round(optimized, 2)
    }

    # keep anomaly flags if present
    if entry["date"] in anomaly_map:
        entry["anomaly"] = True
        entry["anomaly_type"] = anomaly_map[entry["date"]]["type"]
        entry["anomaly_score"] = anomaly_map[entry["date"]]["score"]

    timeseries.append(entry)
    d += timedelta(days=1)

# ---------- single-source lookup ----------
def get_timeseries_costs(date_str):
    for e in timeseries:
        if e["date"] == date_str:
            return e["actual_cost"], e["optimized_cost"]
    return None, None

# ---------- Calendar events (derive metadata, DO NOT override timeseries) ----------
calendar_events = []

# Demo "today" anchor: treat dates <= this as past
CURRENT_DATE = datetime(2026, 1, 15)

for entry in timeseries:
    date = entry["date"]
    actual = entry["actual_cost"]
    optimized = entry["optimized_cost"]
    savings = round(actual - optimized, 2)

    dt = datetime.strptime(date, "%Y-%m-%d")

    # 1) Sale days (always spikes, often future in your dataset)
    if date in SALE_DAYS:
        calendar_events.append({
            "date": date,
            "type": "spike",
            "amount": round(actual, 2),        # cost we'll pay
            "severity": "high",
            "details": "Sales / marketing campaign traffic spike",
            "applied": False,
            "upcoming": dt > CURRENT_DATE
        })
        continue

    # 2) preserve anomaly_map spikes/underutilized as high-priority events
    if date in anomaly_map:
        info = anomaly_map[date]
        if info["type"] == "cost_spike":
            calendar_events.append({
                "date": date,
                "type": "spike",
                "amount": round(actual, 2),
                "severity": "high",
                "details": "Operational spike flagged by anomaly detection",
                "applied": False,
                "upcoming": dt > CURRENT_DATE
            })
            continue
        if info["type"] == "underutilized":
            # underutilized -> optimization opportunity (past or upcoming)
            # for demo, if it's past we may have applied or missed; if future, treat as upcoming opportunity
            if dt <= CURRENT_DATE:
                # older underutilized date: randomly decide applied or missed
                applied = random.random() < 0.6
                calendar_events.append({
                    "date": date,
                    "type": "optimization" if applied else "spike",  # optimization -> green, else treat red
                    "amount": round(savings, 2),
                    "severity": "medium",
                    "details": "Underutilized resources detected — rightsizing " + ("applied" if applied else "missed"),
                    "applied": applied,
                    "upcoming": False
                })
            else:
                calendar_events.append({
                    "date": date,
                    "type": "spike",
                    "amount": round(savings, 2),
                    "severity": "medium",
                    "details": "Upcoming underutilization opportunity",
                    "applied": False,
                    "upcoming": True
                })
            continue

    # 3) Past dates (<= CURRENT_DATE) -> show which opportunities were applied or missed
    if dt <= CURRENT_DATE:
        # meaningful opportunity threshold >= 2000
        if savings >= 2000:
            # more likely that some were applied, but keep some missed
            applied = random.random() < 0.6
            calendar_events.append({
                "date": date,
                "type": "optimization" if applied else "spike",  # optimization -> green; spike -> red (missed)
                "amount": round(savings, 2),
                "severity": "medium" if applied else "high",
                "details": ("Optimization applied (historical)" if applied else "Opportunity missed — extra spend"),
                "applied": applied,
                "upcoming": False
            })
            continue

        # small savings (<2000) — occasionally applied (green) as you asked
        if 0 < savings < 2000:
            applied = random.random() < 0.35  # few small ones were actually optimized
            if applied:
                calendar_events.append({
                    "date": date,
                    "type": "optimization",
                    "amount": round(savings, 2),
                    "severity": "low",
                    "details": "Small optimization applied historically",
                    "applied": True,
                    "upcoming": False
                })
            # else: intentionally do nothing (no calendar event), to avoid clutter
            continue

    # 4) Upcoming dates (> CURRENT_DATE)
    if dt > CURRENT_DATE:
        # upcoming spike/opportunity
        # if savings >= 2000 -> upcoming opportunity (red, show diff we'll pay if not optimized)
        if savings >= 2000:
            calendar_events.append({
                "date": date,
                "type": "spike",
                "amount": round(savings, 2),   # amount we'd pay extra if not optimized
                "severity": "high",
                "details": "Upcoming optimization opportunity / potential extra cost",
                "applied": False,
                "upcoming": True
            })
            continue

        # otherwise no calendar event for minor days to keep calendar clean

# ---------- anomalies list (unchanged logic) ----------
anomalies = []
for e in timeseries:
    if e.get("anomaly"):
        anomalies.append({
            "id": f"anom-{e['date'].replace('-','')}",
            "resource_id": "compute-cluster-east-1" if e["anomaly_type"] == "underutilized" else None,
            "metric": "cpu_avg" if e["anomaly_type"] == "underutilized" else "cost",
            "value": e["actual_cost"],
            "score": e["anomaly_score"],
            "type": e["anomaly_type"],
            "detected_at": e["date"] + "T09:00:00Z"
        })

# ---------- clusters / kpis (unchanged example) ----------
clusters = [
    {
      "id":"compute-cluster-east-1",
      "env":"prod",
      "current_config":"n2-standard-16 (64 GB RAM)",
      "suggested_config":"n2-standard-8 (32 GB RAM)",
      "monthly_cost":21475,
      "potential_savings":21475,
      "cpu_avg":12.5,
      "mem_avg":68,
      "anomaly_score":0.87,
      "anomaly_tags":["underutilized"],
      "owner":{"name":"Alicia Perez","email":"alicia.perez@example.com"},
      "status":"Pending",
      "activity":[
         {"ts":"2026-01-20T10:23:00Z","actor":"system","action":"Flagged","note":"Underutilization detected"},
         {"ts":"2026-01-21T12:03:00Z","actor":"user","action":"Notify","note":"Slack sent to owner"}
      ]
    },
    {
      "id":"ml-training-cluster",
      "env":"dev",
      "current_config":"a2-highgpu-4g (48 GB VRAM)",
      "suggested_config":"a2-highgpu-2g (24 GB VRAM)",
      "monthly_cost":130,
      "potential_savings":130,
      "cpu_avg":65,
      "mem_avg":82,
      "anomaly_score":0.12,
      "anomaly_tags":[],
      "owner":{"name":"Dev Ops","email":"devops@example.com"},
      "status":"Slack Sent",
      "activity":[]
    }
]

kpis = {
    "current_month_spend": round(sum([t["actual_cost"] for t in timeseries if t["date"].startswith("2026-01")]), 2),
    "forecast_next_month": round(sum([t["actual_cost"] for t in timeseries if t["date"].startswith("2026-02")]), 2),
    "projected_savings": round(sum([ev["amount"] for ev in calendar_events if ev["type"]=="optimization" and ev.get("applied")]), 2),
    "utilization_efficiency": 82,
    "actions_identified": len([ev for ev in calendar_events if ev["type"] in ("optimization","spike")]),
    "active_resources": 58,
    "critical_security_alerts": len([a for a in anomalies if a["type"]=="cost_spike"])
}

payload = {
    "kpis": kpis,
    "timeseries": timeseries,
    "calendar_events": calendar_events,
    "clusters": clusters,
    "anomalies": anomalies
}

with open("data.json", "w") as f:
    json.dump(payload, f, indent=2)

print(f"Written data.json with {len(timeseries)} daily records.")
print("Calendar events generated:", len(calendar_events))
# show a few sample calendar events for verification
for ev in calendar_events[:12]:
    print(ev)
