const fields = ['title','explanation','example','realWorldExample','question','hint','answer','reviewQuestion','reviewAnswer'];
export const samples = new Map([
  [
    'Compound interest',
    'Compound interest means you earn interest on your original money and on the interest you’ve already earned. Each time interest is added, the next round starts with a bigger balance.',
    'You save ₹100 at 10% per year. After one year you have ₹110. In year two you earn 10% of ₹110, which is ₹11, so your balance grows to ₹121.',
    'A borrower with an unpaid credit card balance can be charged interest on past interest that was added to the balance.',
    'If you save ₹200 at 10% per year, how much will you have after two years?',
    'Find the balance after year one. Then calculate 10% of that new balance.',
    'After year one you have ₹220. In year two you earn ₹22, leaving a total of ₹242.',
    'You invest ₹500 at 10% per year. How much interest do you earn in the second year?',
    '₹55. The first year increases the balance to ₹550, and 10% of ₹550 is ₹55.'
  ],
  [
    'Photosynthesis',
    'Plants use light energy to turn water and carbon dioxide into sugars. The sugars store energy the plant can use later. Oxygen is released along the way.',
    'A basil plant takes up water through its roots and carbon dioxide through tiny openings in its leaves. In sunlight, the leaves use those ingredients to make sugar.',
    'In a greenhouse, growers use lighting to help crops make sugars when winter days are short.',
    'What happens to the light-dependent part of photosynthesis when you move the basil into a dark cupboard?',
    'Think about which input disappeared.',
    'It slows or stops because the plant has lost its source of light energy.',
    'What two raw materials does a plant use to make sugars during photosynthesis?',
    'Water and carbon dioxide. Light supplies the energy.'
  ],
  [
    'Gradient descent',
    'Gradient descent improves a guess in small steps. It measures which direction makes the error increase fastest, then moves the guess in the opposite direction.',
    'Suppose a model has one adjustable number and its error is lowest at 4. If the current guess is 7 and the error increases as the guess rises near 7, gradient descent takes a step toward smaller numbers.',
    'A weather model can use gradient descent during training to adjust its settings so its predictions better match past observations.',
    'Why can a very large step make the error worse even when it starts in the downhill direction?',
    'Imagine stepping so far down one side of a valley that you reach the other slope.',
    'The step can overshoot the minimum and land somewhere with higher error.',
    'A model’s error increases when its current guess moves a little to the left. Which direction would gradient descent move it?',
    'Right, because gradient descent moves in the direction opposite to the local increase.'
  ]
].map(values => [values[0].toLowerCase(), Object.fromEntries(fields.map((field, index) => [field, values[index]]))]));

const tenseForms = [
  ['Simple', 'I studied yesterday.', 'I study every day.', 'I will study tomorrow.'],
  ['Continuous', 'I was studying at 8.', 'I am studying now.', 'I will be studying at 8.'],
  ['Perfect', 'I had studied before class.', 'I have studied this unit already.', 'I will have studied it by Friday.'],
  ['Perfect continuous', 'I had been studying for an hour before class.', 'I have been studying for an hour.', 'By 8, I will have been studying for an hour.']
];

const tenses = {
  title: 'English tenses',
  explanation: 'Start with two questions: When is the action, and how do you want to present it? Time tells you whether your reference point is past, present, or future. Aspect tells you whether you are presenting the action simply, as in progress, as earlier than a reference point, or as continuing up to that point.',
  sections: [
    { heading: '1. Choose the time', text: 'Use the past for a finished time such as yesterday. The present often describes a habit, a general fact, or a situation now. Use future expressions for predictions, plans, and actions after now. Will is one way to talk about the future, along with forms like going to.' },
    { heading: '2. Choose the aspect', text: 'Simple presents a habit, fact, or event as a whole. Continuous uses be + an -ing verb to show activity in progress. Perfect uses have + a past participle to connect an earlier action to a reference point. Perfect continuous uses have been + an -ing verb to emphasize activity or duration up to that point.' },
    { heading: '3. Compare two common choices', text: '“I finished the report yesterday” uses the past simple because yesterday is a finished past time. “I have finished the report” uses the present perfect because the result matters now and the sentence does not name a finished past time.' },
    { heading: '4. Watch for irregular verbs', text: 'Some past forms and past participles differ: go → went → gone. Say “I went yesterday” or “I have gone there before.” After did, use the base form: “Did you go?”' }
  ],
  diagram: [
    { heading: 'Past', text: 'Before now. I studied yesterday.' },
    { heading: 'Present', text: 'Now or generally. I study every day.' },
    { heading: 'Future', text: 'After now. I will study tomorrow.' }
  ],
  comparison: tenseForms,
  illustration: { src: '/visuals/tenses.svg', alt: 'Time flows from past to present to future: I studied, I study, I will study.' },
  example: '“At 7, I was cooking when the phone rang.” Use past continuous for the cooking in progress and past simple for the event that interrupted it.',
  realWorldExample: 'In a work update, say “I finished the draft yesterday” for a completed task, “I’m editing it now” for work in progress, and “I’ll send it tomorrow” for your next action.',
  question: 'Fill in the blanks with the right forms: “When the lights went out, I ___ (read) a book. I ___ (finish) it yesterday.” Explain why the two forms are different.',
  hint: 'The first action was in progress at a past moment. The second was a completed action at a finished time.',
  answer: '“When the lights went out, I was reading a book. I finished it yesterday.” The first action was in progress, and yesterday places the finished action at a definite past time.',
  reviewQuestion: 'Which is more natural with “yesterday”: “I have called her yesterday” or “I called her yesterday”? Why?',
  reviewAnswer: '“I called her yesterday.” Yesterday is a finished past time, so use the past simple.'
};

for (const topic of ['tenses', 'english tenses', 'verb tenses', 'explain tenses', 'explain english tenses', 'all 12 tenses', '12 tenses']) {
  samples.set(topic, tenses);
}

samples.get('photosynthesis').diagram = [
  { heading: 'Inputs', text: 'Water from roots, carbon dioxide from air, and energy from sunlight.' },
  { heading: 'Leaves', text: 'Plants use light energy to make sugars from water and carbon dioxide.' },
  { heading: 'Outputs', text: 'Sugars store energy. Oxygen is released.' }
];
samples.get('compound interest').diagram = [
  { heading: 'Start', text: 'Deposit ₹100.' },
  { heading: 'Year one', text: 'Earn ₹10. Balance: ₹110.' },
  { heading: 'Year two', text: 'Earn ₹11 on ₹110. Balance: ₹121.' }
];
samples.get('gradient descent').diagram = [
  { heading: 'Measure', text: 'Find which nearby direction increases the error fastest.' },
  { heading: 'Step', text: 'Move a small amount in the opposite direction.' },
  { heading: 'Repeat', text: 'Measure the slope again at your new guess.' }
];

samples.get('photosynthesis').illustration = {
  src: '/visuals/photosynthesis.svg',
  alt: 'Sunlight reaches a plant. Roots take up water, and the leaves make sugar and release oxygen.'
};

export const teluguTenses = {
  title: 'ఆంగ్ల కాలాలు (English tenses)',
  explanation: 'ఏ పని ఎప్పుడు జరిగింది? ఆ పని పూర్తయిందా, కొనసాగుతోందా? ఆంగ్లంలో సరైన క్రియా రూపాన్ని ఎంచుకోవడానికి ఈ రెండు ప్రశ్నలు అడగండి. Past, present, future అనేవి కాలాన్ని సూచిస్తాయి. Simple, continuous, perfect, perfect continuous రూపాలు ఆ పనిని ఎలా చూపిస్తున్నామో చెబుతాయి.',
  sections: [
    { heading: 'ముందుగా కాలాన్ని ఎంచుకోండి', text: 'నిన్న జరిగిన పని కోసం past వాడండి. అలవాట్లు, సాధారణ నిజాలు, ఇప్పుడు జరుగుతున్న పనుల కోసం సందర్భాన్ని బట్టి present వాడండి. ఇక ముందు జరిగే పని గురించి చెప్పడానికి will వంటి future రూపాలు వాడవచ్చు.' },
    { heading: 'పని ఎలా జరుగుతోందో చూడండి', text: 'Simple రూపం అలవాటును లేదా సంఘటనను మొత్తంగా చూపిస్తుంది. Continuous రూపం ఒక సమయంలో పని జరుగుతోందని చూపిస్తుంది. Perfect రూపం అంతకుముందు జరిగిన పనిని మరో సమయంతో కలుపుతుంది. Perfect continuous రూపం ఆ సమయం వరకు పని ఎంతసేపు సాగిందో చూపిస్తుంది.' },
    { heading: 'ఒక ముఖ్యమైన తేడా', text: '“I finished the report yesterday” అంటే నిన్న నివేదిక పూర్తి చేశాను. నిన్న అనే ముగిసిన సమయం ఉంది కాబట్టి past simple. “I have finished the report” అంటే నివేదిక ఇప్పుడు సిద్ధంగా ఉంది. ఫలితం ఇప్పుడు ముఖ్యం కాబట్టి present perfect.' },
    { heading: 'తరచూ జరిగే పొరపాటు', text: 'Did తర్వాత మూల క్రియా రూపం వాడాలి. “Did you go?” సరైనది. “Did you went?” తప్పు. Went అనేది go యొక్క past రూపం.' }
  ],
  diagram: [
    { heading: 'గతం', text: 'ముందు జరిగిన పని. I studied yesterday.' },
    { heading: 'వర్తమానం', text: 'ఇప్పుడు లేదా సాధారణంగా జరిగే పని. I study every day.' },
    { heading: 'భవిష్యత్తు', text: 'ఇక ముందు జరిగే పని. I will study tomorrow.' }
  ],
  comparison: tenseForms,
  example: '“I was cooking when the phone rang.” ఫోన్ మోగినప్పుడు వంట చేస్తూ ఉన్నాను. వంట అప్పటికే కొనసాగుతోంది కాబట్టి “was cooking”; ఫోన్ మోగడం ఒక సంఘటన కాబట్టి “rang”.',
  realWorldExample: 'పని గురించి సహోద్యోగికి చెప్పేటప్పుడు “I finished the draft yesterday” అంటే నిన్న పూర్తి చేశాను. “I’m editing it now” అంటే ఇప్పుడు సరిచేస్తున్నాను. “I’ll send it tomorrow” అంటే రేపు పంపుతాను.',
  question: 'ఖాళీలను పూరించండి: “When the lights went out, I ___ (read) a book. I ___ (finish) it yesterday.” రెండు క్రియా రూపాలు ఎందుకు వేరుగా ఉన్నాయో చెప్పండి.',
  hint: 'మొదటి పని గతంలో ఒక సమయంలో కొనసాగుతోంది. రెండో పని నిన్న పూర్తయింది.',
  answer: '“When the lights went out, I was reading a book. I finished it yesterday.” మొదటిది కొనసాగుతున్న పని కాబట్టి past continuous. రెండోది నిన్న పూర్తయిన పని కాబట్టి past simple.',
  reviewQuestion: 'నిన్న ఫోన్ చేశానని చెప్పడానికి “I have called her yesterday” లేదా “I called her yesterday” ఏది సరైనది? ఎందుకు?',
  reviewAnswer: '“I called her yesterday” సరైనది. Yesterday అనేది ముగిసిన గత సమయం కాబట్టి past simple వాడాలి.'
};

const teluguLoops = {
  title: 'పైథాన్‌లో లూప్‌లు (Python loops)',
  explanation: 'ఒకే పనిని పలుమార్లు చేయడానికి లూప్ వాడతాం. for లూప్ జాబితాలోని ప్రతి అంశాన్ని ఒక్కొక్కటిగా తీసుకుంటుంది. while లూప్ ఇచ్చిన షరతు నిజంగా ఉన్నంత వరకు పనిని మళ్లీ చేస్తుంది.',
  sections: [
    { heading: 'for లూప్ ఎప్పుడు వాడాలి?', text: 'జాబితాలోని ప్రతి అంశంపై ఒకే పని చేయాలంటే for వాడండి. ప్రతి సారి లూప్ వేరియబుల్‌కు తరువాతి అంశం వస్తుంది.' },
    { heading: 'while లూప్ ఎప్పుడు వాడాలి?', text: 'పని ఎన్నిసార్లు చేయాలో ముందే తెలియకపోతే, ఒక షరతు ఆధారంగా while వాడండి. షరతు ఎప్పటికీ నిజంగానే ఉంటే లూప్ ఆగదు.' }
  ],
  diagram: [
    { heading: 'అంశాన్ని తీసుకోండి', text: 'జాబితాలోని మొదటి లేదా తరువాతి అంశాన్ని తీసుకోండి.' },
    { heading: 'పని చేసి మళ్లీ చూడండి', text: 'ఆ అంశంపై పని చేయండి. ఇంకో అంశం ఉంటే కొనసాగించండి. లేకపోతే ఆపండి.' }
  ],
  example: 'for fruit in ["apple", "mango"]:\n    print(fruit)\nమొదట apple, ఆ తరువాత mango ముద్రించబడతాయి.',
  realWorldExample: 'దుకాణం రసీదు తయారు చేసేటప్పుడు, ప్రతి వస్తువు ధరను మొత్తానికి కలపడానికి ఒక లూప్ వాడవచ్చు.',
  question: 'for number in [2, 4, 6]: print(number * 2) ఏ సంఖ్యలను ముద్రిస్తుంది? ఎందుకు?',
  hint: 'జాబితాలోని ప్రతి సంఖ్యను విడిగా రెండుతో గుణించండి.',
  answer: '4, 8, 12. లూప్ 2, 4, 6 ను ఒక్కొక్కటిగా తీసుకుని ప్రతిదాన్ని రెండుతో గుణిస్తుంది.',
  reviewQuestion: 'జాబితాలోని ప్రతి పేరును చూపించడానికి for వాడతారా, while వాడతారా? ఎందుకు?',
  reviewAnswer: 'for వాడతాం. జాబితాలోని ప్రతి పేరును ఒక్కొక్కటిగా తీసుకోవడానికి అది సరిపోతుంది.'
};

export const teluguSamples = new Map(
  [...samples].filter(([, lesson]) => lesson === tenses).map(([name]) => [name, teluguTenses])
);
for (const name of ['python loops', 'loops in python', 'explain python loops', 'explain loops in python', 'పైథాన్‌లో లూప్‌లు']) {
  teluguSamples.set(name, teluguLoops);
}

for (const name of ['కాలాలు', 'ఆంగ్ల కాలాలు', 'ఇంగ్లీష్ కాలాలు', 'క్రియా కాలాలు', 'టెన్సెస్', 'ఇంగ్లీష్ టెన్సెస్', 'ఆంగ్ల క్రియా కాలాలు', 'all english tenses', 'english grammar tenses']) {
  teluguSamples.set(name, teluguTenses);
}
