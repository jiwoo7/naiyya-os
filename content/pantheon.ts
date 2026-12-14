// Aura Pantheon is a set of future ambitions. Every item carries a status so completed
// work is never confused with ideas.
export const pantheon = {
  intro:
    'Aura Pantheon is the long-term direction behind the work: a family of small, personal, privacy-first intelligences that people own outright. Most of it is not built yet. This page separates what exists from what is proposed.',
  selene: {
    title: 'Aura Selene',
    status: 'proposed' as const,
    body: 'A privacy-first AI companion designed to understand mood and context without exporting the person it serves. Selene would be the first figure in the Aura Pantheon. It is a concept in design and is not public.',
  },
  // Principles the Pantheon commits to, framed as binding vows.
  vows: [
    { k: 'ON-DEVICE FIRST', v: 'Inference runs where the person is. Raw signals never need to travel.' },
    { k: 'LEGIBLE BY DEFAULT', v: 'Every conclusion the system draws can be inspected, questioned and corrected.' },
    { k: 'FORGETTING IS A FEATURE', v: 'Memory is opt-in, scoped and erasable in a single gesture.' },
    { k: 'FAIR ACROSS HARDWARE', v: 'Models are tested on cheap cameras and slow networks, not only on clean data.' },
  ],
  explorations: [
    { k: 'Privacy-first AI', v: 'Systems that read emotional signals without storing them.' },
    { k: 'Edge inference', v: 'Running affect models on the device instead of in the cloud.' },
    { k: 'Low-latency AI', v: 'Readings fast enough to feel like a reflection, not a report.' },
    { k: 'On-device intelligence', v: 'Small models a person can own and carry.' },
    { k: 'Human-AI interaction', v: 'Interfaces that show uncertainty and invite correction.' },
  ],
  roadmap: [
    { label: 'SubtleSense web app', status: 'completed' as const, note: 'Live, with journaling, moodboards and timelines.' },
    { label: 'Negative affect skew paper', status: 'completed' as const, note: 'Published on Zenodo, June 2026.' },
    { label: 'SubtleSense Android app', status: 'in-progress' as const, note: 'Built with Median.co; public launch date unconfirmed.' },
    { label: 'IEEE Access manuscript', status: 'submitted' as const, note: 'Submitted; status not independently verified.' },
    { label: 'NAIYYA.OS', status: 'in-progress' as const, note: 'This site.' },
    { label: 'Multi-scale training for fair FER', status: 'proposed' as const, note: 'Future work named in the paper.' },
    { label: 'Aura Selene', status: 'proposed' as const, note: 'On-device companion, in design.' },
    { label: 'Aura Pantheon', status: 'proposed' as const, note: 'A family of personal intelligences.' },
  ],
}
