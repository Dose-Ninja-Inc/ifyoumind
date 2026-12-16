import { createHash } from 'node:crypto';

// Local pilot admission only. The existing planner, adapter, cache and quota own research behavior.
export const PILOT_LIMITS = Object.freeze({ reservations: 252_500, searches: 1, syntheses: 2, requests: 3 });
export const ORIGINAL_HOTEL_PILOT = 'consumer-reset-hotel-pilot-v1';
export const SECOND_HOTEL_PILOT = 'consumer-reset-hotel-pilot-v2';

export function requireSecondHotelPilot(scope) {
  if (scope === ORIGINAL_HOTEL_PILOT) throw new Error('original_hotel_pilot_closed');
  if (scope !== SECOND_HOTEL_PILOT) throw new Error('explicit_second_hotel_pilot_required');
  return scope;
}
const subjects = ['founderscard-elite', 'select-membership'];

// Adapt the conversation reservation callback to the persistent quota signature.
export function reservePilotQuota(reserveWeightedQuota, uid, actionId, founder, now, kind, weight) {
  return reserveWeightedQuota(uid, actionId, kind, founder, now, weight);
}

export function founderResearchPilot({ scope, actor, plan, run, provider, cache, reserve, allowPaid = false, clock = Date.now }) {
  const actionPrefix = requireSecondHotelPilot(scope);
  let researchDecision, stopped = false, correctionUsed = false, researchUsed = false;
  let attempts = { search: 0, synthesis: 0 };
  let reserved = false;
  return {
    // The provider's injected transport must call this before each outbound attempt.
    admitProvider(body) {
      const kind = body.tools.length ? 'search' : 'synthesis';
      if (!allowPaid || !reserved || stopped ||
          attempts.search + attempts.synthesis >= PILOT_LIMITS.requests ||
          attempts[kind] >= (kind === 'search' ? PILOT_LIMITS.searches : PILOT_LIMITS.syntheses)) {
        throw new Error('pilot_provider_cap');
      }
      attempts[kind]++;
    },
    async respond(data) {
      if (stopped) return { state: 'unavailable', failure: 'pilot_stopped' };
      if (!data || typeof data.decisionId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(data.decisionId) ||
          typeof data.actionId !== 'string') return { state: 'invalid' };
      const queries = plan(data, data.history);
      if (queries.length !== subjects.length || subjects.some(id => !queries.some(query => query.subjectId === id))) {
        return { state: 'invalid', failure: 'pilot_subject_scope' };
      }
      if (researchDecision && data.decisionId !== researchDecision) return { state: 'limit' };
      if (researchUsed && (data.research || correctionUsed)) return { state: 'limit' };
      reserved = false;
      // Keep v1 cached evidence outside v2 even if a caller reuses a browser decision ID.
      const decisionId = createHash('sha256').update(actionPrefix + '\n' + data.decisionId).digest('hex');
      const result = await run({ ...data, decisionId }, {
        actor, provider, cache, now: clock,
        reserve: async (user, _actionId, founder, now, kind, weight) => {
          if (!allowPaid || stopped || user !== actor.uid) return false;
          if (kind === 'research' && weight === 250_000 && !researchUsed) {
            researchUsed = true;
            researchDecision = data.decisionId;
          } else if (kind === 'ordinary' && weight === 2_500 && researchUsed && !correctionUsed) {
            correctionUsed = true;
          } else return false;
          reserved = await reserve(user, actionPrefix + '-' + kind, founder, now, kind, weight);
          return reserved;
        },
      });
      if (allowPaid && (researchUsed || result.reservationState === 'unknown') && result.state !== 'ok') stopped = true;
      reserved = false;
      return result;
    },
  };
}
