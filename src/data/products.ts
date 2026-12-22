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

const allProducts: Product[] = [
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
  {
    slug: 'chess-arm',
    name: 'Chess Robot Arm',
    title: 'Chess Robot Arm: A Robot That Plays You Over the Board',
    tagline: 'A robotic arm that sits across a real chessboard and plays its moves against a human.',
    category: 'Robotics',
    previewVideo: media('products/chess-arm/chess-preview.mp4'),
    fullVideo: media('products/chess-arm/chess-full.mp4'),
    poster: media('products/chess-arm/chess-poster.jpg'),
    summary: [
      'Chess Robot Arm turns a game against a computer into a game across a physical board. You make your move by hand, the robot works out its reply and its arm reaches over, picks up the right piece and sets it down on the target square.',
      'An overhead camera watches the board from above, and the laptop beside it mirrors the game on a digital board next to the live camera view. That link between what the camera sees and where the arm moves is what lets the robot keep up with a real game, move after move.',
      'It is a hands-on showcase of perception, planning and precise pick and place working together, and an approachable way to show how a robot can share a task with a person at the same table.',
    ],
    highlights: [
      { label: 'Physical play', detail: 'Picks and places pieces on a real board' },
      { label: 'Vision', detail: 'Overhead camera keeps track of the board' },
      { label: 'Digital board', detail: 'Game mirrored on screen beside the camera feed' },
      { label: 'Human and robot', detail: 'Plays turn by turn against a person at the table' },
    ],
  },
  {
    slug: 'surface-cleaner',
    name: 'Autonomous Surface Cleaner',
    title: 'Autonomous Surface Cleaner: A Robot Arm That Learns to Wipe',
    tagline: 'A 5-DOF arm that spots debris on a surface and sweeps it clear on its own.',
    category: 'Robotics',
    previewVideo: media('products/surface-cleaner/cleaner-preview.mp4'),
    fullVideo: media('products/surface-cleaner/cleaner-full.mp4'),
    poster: media('products/surface-cleaner/cleaner-poster.jpg'),
    summary: [
      'Autonomous Surface Cleaner is a SO-ARM101 robotic arm fitted with a wiper blade. A camera looks at the work surface, a CNN picks out where the debris is, and the arm sweeps it off to the side, pass after pass, until the area is clear.',
      'How to wipe is not hard-coded. The arm is driven by a deep reinforcement learning policy trained with Soft Actor-Critic, which learns which strokes clear the target area best. A live dashboard shows the camera feed with detections, the joint angles of all five joints, learning curves and an event log, and it also carries a local language model assistant through Ollama.',
      'The same approach can carry over to wiping benches, tables and work surfaces in labs, kitchens and light industry.',
    ],
    highlights: [
      { label: 'Perception', detail: 'CNN detects debris from the camera feed' },
      { label: 'Learned control', detail: 'SAC deep reinforcement learning policy' },
      { label: 'Hardware', detail: 'SO-ARM101 5-DOF arm with a wiper end effector' },
      { label: 'Dashboard', detail: 'Live joints, learning curves and event stream' },
      { label: 'Local AI', detail: 'Ollama-based assistant running on site' },
    ],
  },
  {
    slug: 'chiti',
    name: 'CHITI',
    title: 'CHITI: A Voice Companion Robot with a CRT Face',
    tagline: 'A desktop robot you wake by name, that talks back and shows its voice on a CRT screen.',
    category: 'Physical AI',
    previewVideo: media('products/chiti/chiti-preview.mp4'),
    fullVideo: media('products/chiti/chiti-full.mp4'),
    poster: media('products/chiti/chiti-poster.jpg'),
    summary: [
      'CHITI is a desktop companion robot you talk to. Say "Wake up CHITI" and it starts listening, answers out loud and handles everyday requests. In the demo it plays a song on request and drafts an invitation email for a get-together.',
      'Speech comes in through a speech-to-text engine that handles Indian English and regional accents, and replies go out through Piper text-to-speech. The wake word runs on openWakeWord, and the assistant sits on an open-source interface.',
      'Its face is an old CRT television turned into an audio visualiser. The voice output drives the horizontal deflection and the deflection yoke is rotated 90 degrees, so every word CHITI speaks is drawn on the screen as a live waveform. Above the screen, a vision sensor passes the X-Y position of the person in front of it to a microcontroller, which moves servo-driven eyes to follow them.',
    ],
    highlights: [
      { label: 'Wake word', detail: '"Wake up CHITI", built on openWakeWord' },
      { label: 'Voice in and out', detail: 'Speech-to-text tuned for Indian accents, Piper TTS for replies' },
      { label: 'CRT face', detail: 'Voice shown as a live waveform using a 90° rotated yoke' },
      { label: 'Eyes that follow', detail: 'X-Y tracking from a vision sensor drives servo eyes' },
      { label: 'Everyday tasks', detail: 'Plays music and drafts emails on request' },
    ],
  },
  {
    slug: 'quadruped',
    name: 'Voice-Controlled Quadruped',
    title: 'Voice-Controlled Quadruped: A Walking Robot That Runs Entirely on the Edge',
    tagline: 'A four-legged robot that walks, poses and reacts to spoken commands, with no cloud needed.',
    category: 'Physical AI',
    previewVideo: media('products/quadruped/quadruped-preview.mp4'),
    fullVideo: media('products/quadruped/quadruped-full.mp4'),
    poster: media('products/quadruped/quadruped-poster.jpg'),
    summary: [
      'This quadruped robot walks with adaptive, dynamic gaits learned through deep reinforcement learning, and it can also move expressively, from stretching to striking a pose.',
      'You control it by talking to it. A voice-to-action model, built with generative AI, turns natural spoken commands into movement. It understands around 12 commands for walking and expressive actions, and its small display shows information in three languages.',
      'The whole pipeline runs on the robot’s own edge hardware: gait control, voice command processing, action execution and the multilingual display. That keeps it responsive in real time and lets it work fully on its own, without cloud services or an internet connection.',
    ],
    highlights: [
      { label: 'Learned gaits', detail: 'Adaptive walking and expressive moves trained with DRL' },
      { label: 'Voice to action', detail: 'Natural spoken commands mapped to movement with generative AI' },
      { label: 'Commands', detail: 'Around 12 commands for locomotion and expressions' },
      { label: 'Multilingual display', detail: 'On-board screen in three languages' },
      { label: 'Fully offline', detail: 'Everything runs on edge hardware, no internet needed' },
    ],
  },
]

/**
 * Order of the cards in the Products row. To reorder, move slugs around here.
 * Any product not listed is added at the end.
 */
const DISPLAY_ORDER = [
  'chiti',
  'madaivirundhu',
  'quadruped',
  'staircase-robot',
  'chess-arm',
  'surface-cleaner',
  'atas',
  'nirvana',
]

export const products: Product[] = [
  ...DISPLAY_ORDER.map((slug) => allProducts.find((product) => product.slug === slug)).filter(
    (product): product is Product => Boolean(product),
  ),
  ...allProducts.filter((product) => !DISPLAY_ORDER.includes(product.slug)),
]

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug)
}
