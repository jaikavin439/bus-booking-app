import type { Operator, Route, Schedule, Coupon } from "../types";
export declare const CITIES: string[];
export declare const OPERATORS: Operator[];
export declare function buildRoutes(): Route[];
export declare const ROUTES: Route[];
export declare function buildSchedulesForRoute(route: Route, date: string): Schedule[];
export declare const COUPONS: Coupon[];
export declare const POPULAR_ROUTES: {
    source: string;
    destination: string;
}[];
//# sourceMappingURL=mockData.d.ts.map