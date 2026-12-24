import { Router } from "express";
import { Quotation } from "../../models/Quotation";
import { VisitEvent } from "../../models/VisitEvent";
import { asyncHandler } from "../../utils";

export const analyticsRouter = Router();

const ALLOWED_DAYS = [1, 7, 30, 90];

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

analyticsRouter.get(
  "/analytics",
  asyncHandler(async (req, res) => {
    const requested = Number(req.query.days) || 7;
    const days = ALLOWED_DAYS.includes(requested) ? requested : 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const todayStart = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [events, quotations, recentQuotations] = await Promise.all([
      VisitEvent.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 }).lean(),
      Quotation.countDocuments({ createdAt: { $gte: since } }),
      Quotation.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 })
        .limit(10)
        .select("quotationNo customer.name customer.mobile total createdAt")
        .lean(),
    ]);

    const pageviews = events.filter((event) => event.type === "pageview");
    const attempts = events.filter((event) => event.type === "estimate_attempt");
    const estimateViews = pageviews.filter((event) => event.path.startsWith("/estimator"));

    const uniqueVisitorIds = new Set<string>();
    for (const event of events) uniqueVisitorIds.add(event.visitorId || event.ipHash);

    const todayEvents = events.filter((event) => new Date(event.createdAt) >= todayStart);
    const todayVisitors = new Set<string>();
    for (const event of todayEvents) todayVisitors.add(event.visitorId || event.ipHash);

    const cityMap = new Map<
      string,
      {
        city: string;
        region: string;
        country: string;
        visitors: Set<string>;
        pageviews: number;
        estimateAttempts: number;
      }
    >();
    for (const event of events) {
      const city = event.city || "Unknown";
      const region = event.region || "";
      const country = event.country || "";
      const key = `${city}|${region}|${country}`;
      const entry = cityMap.get(key) || {
        city,
        region,
        country,
        visitors: new Set<string>(),
        pageviews: 0,
        estimateAttempts: 0,
      };
      entry.visitors.add(event.visitorId || event.ipHash);
      if (event.type === "pageview") entry.pageviews += 1;
      if (event.type === "estimate_attempt") entry.estimateAttempts += 1;
      cityMap.set(key, entry);
    }
    const topCities = Array.from(cityMap.values())
      .map((entry) => ({
        city: entry.city,
        region: entry.region,
        country: entry.country,
        visitors: entry.visitors.size,
        pageviews: entry.pageviews,
        estimateAttempts: entry.estimateAttempts,
      }))
      .sort((a, b) => b.visitors - a.visitors || b.pageviews - a.pageviews)
      .slice(0, 12);

    const pageMap = new Map<string, { path: string; views: number; visitors: Set<string> }>();
    for (const event of pageviews) {
      const path = event.path || "/";
      const entry = pageMap.get(path) || { path, views: 0, visitors: new Set<string>() };
      entry.views += 1;
      entry.visitors.add(event.visitorId || event.ipHash);
      pageMap.set(path, entry);
    }
    const topPages = Array.from(pageMap.values())
      .map((entry) => ({ path: entry.path, views: entry.views, visitors: entry.visitors.size }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 12);

    const dailyMap = new Map<
      string,
      { date: string; pageviews: number; estimateAttempts: number; visitors: Set<string> }
    >();
    const startDay = new Date(since);
    startDay.setUTCHours(0, 0, 0, 0);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    for (let cursor = new Date(startDay); cursor <= today; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      const key = dayKey(cursor);
      dailyMap.set(key, { date: key, pageviews: 0, estimateAttempts: 0, visitors: new Set<string>() });
    }
    for (const event of events) {
      const key = dayKey(new Date(event.createdAt));
      const entry = dailyMap.get(key) || {
        date: key,
        pageviews: 0,
        estimateAttempts: 0,
        visitors: new Set<string>(),
      };
      if (event.type === "pageview") entry.pageviews += 1;
      if (event.type === "estimate_attempt") entry.estimateAttempts += 1;
      entry.visitors.add(event.visitorId || event.ipHash);
      dailyMap.set(key, entry);
    }
    const daily = Array.from(dailyMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((entry) => ({
        date: entry.date,
        pageviews: entry.pageviews,
        estimateAttempts: entry.estimateAttempts,
        visitors: entry.visitors.size,
      }));

    const recentEvents = events.slice(0, 80).map((event) => ({
      id: String(event._id),
      type: event.type,
      path: event.path,
      referrer: event.referrer,
      city: event.city,
      region: event.region,
      country: event.country,
      device: event.device,
      details: event.details,
      amount: event.amount,
      visitor: (event.visitorId || event.ipHash || "").slice(0, 8),
      createdAt: event.createdAt,
    }));

    res.json({
      periodDays: days,
      summary: {
        pageviews: pageviews.length,
        uniqueVisitors: uniqueVisitorIds.size,
        estimateViews: estimateViews.length,
        estimateAttempts: attempts.length,
        quotations,
        conversionRate: attempts.length
          ? Math.round((quotations / attempts.length) * 1000) / 10
          : 0,
      },
      today: {
        pageviews: todayEvents.filter((event) => event.type === "pageview").length,
        uniqueVisitors: todayVisitors.size,
        estimateAttempts: todayEvents.filter((event) => event.type === "estimate_attempt").length,
      },
      daily,
      topCities,
      topPages,
      recentEvents,
      recentQuotations,
    });
  })
);
