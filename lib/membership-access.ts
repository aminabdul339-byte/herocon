import "server-only";
import {cache} from "react";
import type {Customer} from "@/lib/customer-auth";
// Compatibility field for former paid features; private owner actions use a separate owner-ID guard.
export const membershipEntitlement=cache(async(customer:Customer):Promise<{premium:boolean;trialEndsAt:string|null}>=>({premium:Boolean(customer?.id),trialEndsAt:null}));
export async function checkActiveMembership(customer:Customer):Promise<boolean>{return (await membershipEntitlement(customer)).premium;}
