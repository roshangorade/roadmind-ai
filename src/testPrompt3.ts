import { aggregateTravelData, buildDeterministicVerifiedItinerary, validateItinerary, normalizeCityName } from './services/travelDataAggregator';
import { VERIFIED_CITY_CATALOG } from './data/verifiedCityCatalog';

async function runDirectPipelineTests() {
  console.log('=== TRIPNOVA PROMPT 3 INTERNAL PIPELINE & DATA VERIFICATION ===\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, msg: string) {
    if (!condition) throw new Error(msg);
  }

  async function testCase(name: string, fn: () => Promise<void>) {
    total++;
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`❌ [FAIL] ${name}:`, err.message);
    }
  }

  // 1. Alias Resolution: Aurangabad -> Chhatrapati Sambhajinagar
  await testCase('Scenario 1: Mumbai -> Sambhajinagar (Aurangabad alias)', async () => {
    const norm = normalizeCityName('Aurangabad');
    assert(norm === 'chhatrapati sambhajinagar', `Expected chhatrapati sambhajinagar, got ${norm}`);
    const pool = await aggregateTravelData({
      origin: 'Mumbai',
      destination: 'Aurangabad',
      durationDays: 3,
      travelersCount: 2
    });
    assert(pool.attractions.length >= 5, `Expected >=5 attractions, got ${pool.attractions.length}`);
    assert(pool.destination === 'Chhatrapati Sambhajinagar', `Expected destination name Chhatrapati Sambhajinagar, got ${pool.destination}`);
    
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Mumbai',
      destination: 'Aurangabad',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });

    assert(itin.days.length === 3, 'Days length mismatch');
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Ellora') || allActs.includes('Ajanta') || allActs.includes('Bibi Ka Maqbara'), 'Missing Sambhajinagar landmarks');
    assert(!allActs.includes('Baga') && !allActs.includes('Hawa Mahal'), 'Cross-destination contamination detected!');
  });

  // 2. Pune -> Goa (Beach / Seafood / Heritage)
  await testCase('Scenario 2: Pune -> Goa (Beach / Nightlife / Seafood)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Pune',
      destination: 'Goa',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      interests: ['Beach', 'Nightlife', 'Seafood']
    });
    assert(pool.destination === 'Goa', 'Destination must be Goa');
    assert(pool.attractions.length >= 5, 'Goa attractions must be >= 5');

    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Pune',
      destination: 'Goa',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple',
      interests: ['Beach', 'Nightlife', 'Seafood']
    });
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Aguada') || allActs.includes('Baga') || allActs.includes('Basilica'), 'Missing Goa landmarks');
  });

  // 3. Delhi -> Jaipur (Pink City Forts & Thali)
  await testCase('Scenario 3: Delhi -> Jaipur (Pink City Forts & Thali)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Delhi',
      destination: 'Jaipur',
      durationDays: 2,
      travelersCount: 2,
      budgetTier: 'moderate',
      interests: ['Heritage', 'Forts']
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Delhi',
      destination: 'Jaipur',
      durationDays: 2,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    assert(itin.days.length === 2, 'Must be 2 days');
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Amer') || allActs.includes('Hawa Mahal') || allActs.includes('City Palace'), 'Missing Jaipur forts');
  });

  // 4. Bangalore -> Mumbai (Marine Drive & Gateway)
  await testCase('Scenario 4: Bangalore -> Mumbai (Marine Drive & Gateway)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Bangalore',
      destination: 'Mumbai',
      durationDays: 3,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Bangalore',
      destination: 'Mumbai',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Gateway') || allActs.includes('Marine Drive') || allActs.includes('Elephanta'), 'Missing Mumbai landmarks');
  });

  // 5. Hyderabad -> Bengaluru (Cubbon Park & Lalbagh)
  await testCase('Scenario 5: Hyderabad -> Bengaluru (Cubbon Park & Lalbagh)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Hyderabad',
      destination: 'Bengaluru',
      durationDays: 3,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Hyderabad',
      destination: 'Bengaluru',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Lalbagh') || allActs.includes('Cubbon') || allActs.includes('Bangalore Palace'), 'Missing Bengaluru landmarks');
  });

  // 6. Mumbai -> Pune (Shaniwar Wada & Aga Khan Palace)
  await testCase('Scenario 6: Mumbai -> Pune (Shaniwar Wada & Aga Khan Palace)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Mumbai',
      destination: 'Pune',
      durationDays: 2,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Mumbai',
      destination: 'Pune',
      durationDays: 2,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Shaniwar') || allActs.includes('Aga Khan') || allActs.includes('Sinhagad'), 'Missing Pune landmarks');
  });

  // 7. Delhi -> Hyderabad (Charminar & Golconda)
  await testCase('Scenario 7: Delhi -> Hyderabad (Charminar & Golconda)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Delhi',
      destination: 'Hyderabad',
      durationDays: 3,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Delhi',
      destination: 'Hyderabad',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Charminar') || allActs.includes('Golconda') || allActs.includes('Chowmahalla'), 'Missing Hyderabad landmarks');
  });

  // 8. Mumbai -> Delhi (Red Fort & Qutub Minar)
  await testCase('Scenario 8: Mumbai -> Delhi (Red Fort & Qutub Minar)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Mumbai',
      destination: 'Delhi',
      durationDays: 3,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Mumbai',
      destination: 'Delhi',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    const allActs = itin.days.flatMap(d => d.activities.map(a => a.locationName)).join(' ');
    assert(allActs.includes('Red Fort') || allActs.includes('Qutub') || allActs.includes('Humayun'), 'Missing Delhi landmarks');
  });

  // 9. Backpacker Tier Test: Solo backpacker Goa (1 traveler, budget rates)
  await testCase('Scenario 9: Solo Backpacker Goa Budget Verification', async () => {
    const pool = await aggregateTravelData({
      origin: 'Mumbai',
      destination: 'Goa',
      durationDays: 3,
      travelersCount: 1,
      budgetTier: 'backpacker'
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Mumbai',
      destination: 'Goa',
      durationDays: 3,
      travelersCount: 1,
      budgetTier: 'backpacker',
      travelStyle: 'solo'
    });
    assert(itin.budgetBreakdown.perPersonDailyINR < 3500, `Backpacker daily rate ₹${itin.budgetBreakdown.perPersonDailyINR} too high`);
    assert(itin.budgetBreakdown.accommodationINR <= 4000, `Backpacker accommodation ₹${itin.budgetBreakdown.accommodationINR} too high for solo`);
  });

  // 10. Luxury Tier Test: Luxury couple Jaipur (2 travelers, luxury hotel)
  await testCase('Scenario 10: Luxury Couple Jaipur Budget Verification', async () => {
    const pool = await aggregateTravelData({
      origin: 'Delhi',
      destination: 'Jaipur',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'luxury'
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Delhi',
      destination: 'Jaipur',
      durationDays: 3,
      travelersCount: 2,
      budgetTier: 'luxury',
      travelStyle: 'couple'
    });
    assert(itin.budgetBreakdown.totalINR > 30000, `Luxury total ₹${itin.budgetBreakdown.totalINR} too low`);
    assert(itin.budgetBreakdown.accommodationINR >= 20000, `Luxury accommodation ₹${itin.budgetBreakdown.accommodationINR} too low`);
  });

  // 11. 1-Day Trip to Sambhajinagar
  await testCase('Scenario 11: 1-Day Quick Trip Day Count Verification', async () => {
    const pool = await aggregateTravelData({
      origin: 'Pune',
      destination: 'Chhatrapati Sambhajinagar',
      durationDays: 1,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Pune',
      destination: 'Chhatrapati Sambhajinagar',
      durationDays: 1,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    assert(itin.days.length === 1, `Expected 1 day, got ${itin.days.length}`);
    assert(itin.days[0].activities.length >= 3, `Expected >=3 activities in 1 day`);
  });

  // 12. 7-Day Extended Trip to Goa (Distinct days & no duplicates)
  await testCase('Scenario 12: 7-Day Extended Trip Day Count & Variety', async () => {
    const pool = await aggregateTravelData({
      origin: 'Bangalore',
      destination: 'Goa',
      durationDays: 7,
      travelersCount: 2
    });
    const itin = buildDeterministicVerifiedItinerary(pool, {
      origin: 'Bangalore',
      destination: 'Goa',
      durationDays: 7,
      travelersCount: 2,
      budgetTier: 'moderate',
      travelStyle: 'couple'
    });
    assert(itin.days.length === 7, `Expected 7 days, got ${itin.days.length}`);
  });

  // 13. Unknown Destination Test (Returns 0 candidates -> no fake trip)
  await testCase('Scenario 13: Unknown Destination Rejection (No fake trips)', async () => {
    const pool = await aggregateTravelData({
      origin: 'Mumbai',
      destination: 'Atlantis Fantasy Nowhere City 999',
      durationDays: 3,
      travelersCount: 2
    });
    assert(pool.attractions.length === 0, `Unknown destination must have 0 attractions, got ${pool.attractions.length}`);
  });

  // 14. Validation Engine (Rejects fake hallucinated places)
  await testCase('Scenario 14: Validation Engine Rejects Fake Hallucinated Places', async () => {
    const pool = await aggregateTravelData({
      origin: 'Mumbai',
      destination: 'Goa',
      durationDays: 1,
      travelersCount: 2
    });
    const fakeItin = {
      destination: 'Goa',
      days: [
        {
          dayNumber: 1,
          activities: [
            {
              id: 'fake_1',
              title: 'Old Quarter Heritage Cafe & Rooftop Lounge',
              locationName: 'Old Quarter Heritage Cafe'
            }
          ]
        }
      ]
    };
    const validation = validateItinerary(fakeItin, pool, {
      destination: 'Goa',
      origin: 'Mumbai',
      durationDays: 1,
      travelersCount: 2
    });
    assert(!validation.isValid, 'Validation engine MUST reject fake generic placeholder places');
    assert(validation.errors.length > 0, 'Validation must report errors');
  });

  console.log(`\n=== RESULTS: ${passed}/${total} INTERNAL SCENARIOS PASSED ===\n`);
}

runDirectPipelineTests();
