export type Product = {
  /** Used in the page address: #/products/<slug> */
  slug: string
  name: string
  title: string
  tagline: string
  category: string
  /** Short muted clip that plays when a card is hovered */
  previewVideo: string
  /** Full walkthrough shown on the product page (the poster is shown if there is none) */
  fullVideo?: string
  poster: string
  summary: string[]
  highlights: { label: string; detail: string }[]
  /**
   * If the product already lives on its own subdomain, set this. The card and
   * the product page then show a "View product" button that opens it.
   */
  externalUrl?: string
}

const media = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const products: Product[] = [
  {
    slug: 'atas',
    name: 'ATAS 2.0',
    title: 'ATAS 2.0: Autonomous Highway Co-Pilot',
    tagline: 'Highway driving decisions that are made safely and explained in plain language.',
    category: 'Autonomous mobility',
    previewVideo: media('products/atas/atas-preview.mp4'),
    fullVideo: media('products/atas/atas-full.mp4'),
    poster: media('products/atas/atas-poster.jpg'),
    summary: [
      'ATAS 2.0 is a highway driving assistant that decides when to hold a lane, speed up, brake or change lanes, and then tells you why it did it. It pairs a deep reinforcement learning driver with a generative AI analyst, and it is tested end to end in the CARLA 0.9.16 simulator.',
      'The driving agent is a PPO model that reads fifteen live signals, including speed, lane position, the distance and relative speed of nearby vehicles, and how dense the traffic is. Every move it proposes is checked by an independent safety layer before it reaches the car, and an adaptive speed estimator keeps the target speed within what the road actually allows.',
      'Scenarios can be described in everyday words. Type or speak something like "seven cars on the left lane, keep the middle lane clear" and ATAS builds that traffic for you. After each run, the AI analyst turns the recorded data into a readable report covering what the car did, which safety events came up and how the mission went, and you can ask it follow-up questions.',
    ],
    highlights: [
      { label: 'Decision engine', detail: 'PPO agent working from a 15-signal view of the road' },
      { label: 'Safety first', detail: 'Independent safety layer checks every proposed action' },
      { label: 'Speed control', detail: 'Adaptive feasible-speed estimator sets safe limits' },
      { label: 'Explainable', detail: 'Plain-language mission reports and a chat interface' },
      { label: 'Scenario builder', detail: 'Describe traffic by text or voice and run it in CARLA' },
    ],
  },
  {
    slug: 'madaivirundhu',
    name: 'MadaiVirundhu',
    title: 'MadaiVirundhu: AI Kitchen Companion',
    tagline: 'Snap a dish and cook it step by step, with recipes read aloud and an AI chef on hand.',
    category: 'Culinary AI',
    previewVideo: media('products/madaivirundhu/madaivirundhu-preview.mp4'),
    fullVideo: media('products/madaivirundhu/madaivirundhu-full.mp4'),
    poster: media('products/madaivirundhu/madaivirundhu-poster.jpg'),
    externalUrl: 'https://madaivirundhu.kauverylabs.ai/',
    summary: [
      'MadaiVirundhu is a cooking assistant that runs on a small edge device and opens in any browser. Point a camera at a dish or upload a photo, and it recognises the dish, scales the recipe to the number of people you are cooking for and walks you through it one step at a time, with a timer on each step.',
      'Your hands stay free, because every step can be read aloud. Questions along the way, like a substitute for butter or why the dough needs a cold rest, go to a chef assistant that answers from a checked recipe and cooking knowledge base, not from guesswork.',
      'It also carries an in-house language model built for South Indian cooking, trained from scratch by the team and running on the device itself.',
    ],
    highlights: [
      { label: 'Dish recognition', detail: 'Identifies 25 dishes from a live photo or upload' },
      { label: 'Guided cooking', detail: 'Scaled ingredients, step timers and spoken steps' },
      { label: 'Chef assistant', detail: 'Answers grounded in a curated cooking knowledge base' },
      { label: 'Edge hosted', detail: 'Runs on a Raspberry Pi 5, reachable securely online' },
    ],
  },
  {
    slug: 'nirvana',
    name: 'NIRVANA',
    title: 'NIRVANA: Autonomous Firefighting Robot',
    tagline: 'An autonomous rover that explores indoors, locates a fire and plans a safe route to it.',
    category: 'Robotics',
    previewVideo: media('products/nirvana/nirvana-preview.mp4'),
    fullVideo: media('products/nirvana/nirvana-full.mp4'),
    poster: media('products/nirvana/nirvana-poster.jpg'),
    summary: [
      'NIRVANA is a firefighting robot prototype built to go where it is unsafe to send people first. It explores an indoor space on its own, works out where a fire is and moves toward it so suppression can begin sooner.',
      'The rover reads LiDAR, thermal, gas, ultrasonic and wheel odometry together and fuses them with an Extended Information Filter, so one noisy sensor does not throw off its picture of the room. LiDAR frontier exploration and RRT* path planning take it through unfamiliar layouts, and a PPO reinforcement learning policy decides how to respond as conditions change.',
      'The policy is trained with a curriculum inside a MuJoCo physics simulation that generates new indoor layouts for every run. Operators follow along on a live web console with telemetry and a 3D view, can give voice commands, and can look back through a log of every fire event and past run.',
      'NIRVANA is a research prototype. Its navigation and decision making are developed and tested in simulation, and it is not a certified firefighting system.',
    ],
    highlights: [
      { label: 'Sensor fusion', detail: 'LiDAR, thermal, gas, ultrasonic and odometry fused with an EIF' },
      { label: 'Navigation', detail: 'Frontier exploration and RRT* planning through unknown rooms' },
      { label: 'Decision making', detail: 'PPO policy trained with curriculum learning' },
      { label: 'Simulation', detail: 'MuJoCo world with procedurally generated indoor layouts' },
      { label: 'Operator console', detail: 'Live telemetry, 3D view, voice commands and run history' },
    ],
  },
  {
    slug: 'staircase-robot',
    name: 'Stair-Climbing Rover',
    title: 'Stair-Climbing Rover: Physical AI for Uneven Ground',
    tagline: 'A multi-wheeled edge AI robot built to climb steps where ordinary rovers stop.',
    category: 'Physical AI',
    previewVideo: media('products/staircase-robot/staircase-preview.mp4'),
    fullVideo: media('products/staircase-robot/staircase-full.mp4'),
    poster: media('products/staircase-robot/staircase-poster.jpg'),
    summary: [
      'Most mobile robots are built for flat floors. The Stair-Climbing Rover is a prototype that takes on steps and uneven ground, and in the demo it climbs a lab-scale staircase on its multi-wheeled chassis.',
      'All of its intelligence runs on board. A Raspberry Pi paired with a Hailo AI accelerator handles perception and inference on the robot itself, with no cloud connection needed. The project brings together staircase perception, adaptive locomotion across changes in height, and motor control driven by AI decision making, drawing on reinforcement learning and language models.',
      'The aim is mobility for places that are hard to reach, such as search and rescue, industrial inspection, disaster response and autonomous movement through unstructured spaces.',
      'This is a research prototype. The demo shows the climbing capability, and its autonomous staircase detection and control are still being validated.',
    ],
    highlights: [
      { label: 'Edge AI', detail: 'On-device inference with Raspberry Pi and Hailo' },
      { label: 'Perception', detail: 'Staircase and terrain detection, in active development' },
      { label: 'Locomotion', detail: 'Multi-wheeled platform that adapts to step height' },
      { label: 'Control', detail: 'AI-driven decisions linked directly to motor actuation' },
      { label: 'Use cases', detail: 'Search and rescue, inspection and disaster response' },
    ],
  },
]

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug)
}
