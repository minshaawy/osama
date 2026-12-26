/* Contact details and project text. Change them here and the page and cv.html follow.
   Open the site with ?draft at the end of the address to see every draft piece outlined. */
window.SITE = {
  // Draft: replace with the real email and profile links.
  email: 'osama.alaa@example.com',
  links: [['LinkedIn', 'https://www.linkedin.com/'], ['Behance', 'https://www.behance.net/']],

  // Draft: `steps` and `end`.
  cases: {
    superpay: { name: 'SuperPay by e&', facts: ['Fintech', 'Payment terminal and web dashboard', 'Merchants'],
      intro: 'Merchant-facing design for SuperPay, e&’s payments platform: the terminal on the counter, and the web dashboard merchants use to track sales, refunds, customers and payment links.',
      steps: [['Start at the counter', 'I mapped a payment from the first key press to the printed receipt, then took out every screen that only existed for the system.'], ['One amount, one action', 'The terminal shows a single number and a single thing to do. Errors say what to try next, in the words a cashier would use.'], ['Make the two agree', 'Status names, colours and totals match on the terminal and the dashboard, so a refund looks like the same refund in both.']],
      end: 'Next time I would test the terminal outdoors much earlier. Sunlight changes everything.' },
    tawuniya: { name: 'Tawuniya', facts: ['Insurance, B2C', 'Product designer, on-site', '2025 to now'],
      intro: 'Claims, enrolment and member-portal experiences for one of the region’s most-used insurance platforms.',
      steps: [['Find the worry', 'I read through the journey from the moment something goes wrong, and wrote down the question people have at each step.'], ['Ask for less', 'The claim starts with what happened. Anything already on file is filled in and shown back for a quick check.'], ['Never leave a blank', 'Every claim has a status, a reason and a next step, so silence is never the answer.']],
      end: 'The best screen in this project is the one that tells you there is nothing left to do.' },
    eand: { name: 'e& Egypt', facts: ['Telecom, mobile', 'UI/UX designer, hybrid', '1 year 1 month, 2024 to 2025'],
      intro: 'Customer self-service, plan selection and account management: telecom complexity translated into a clean, mobile-first interface.',
      steps: [['Sort the reasons', 'I grouped what people come to do into three: check, change and pay. The home screen follows that order.'], ['Let them play', 'Plans became something to adjust, with the price moving as you do. No comparing tables on a small screen.'], ['Design for one thumb', 'The main action stays within reach, and every change is confirmed in plain words before it happens.']],
      end: 'Designing for the phone first made the desktop version shorter too.' },
    tqnia: { name: 'Tqnia IT', facts: ['Internal tools', 'UI/UX designer, Cairo', '2024, six months'],
      intro: 'Admin interfaces, data dashboards and workflow tools for an IT services firm. My first taste of designing for power users.',
      steps: [['Watch the work', 'I sat with the people using the tools and noted what they did over and over, not what they said was missing.'], ['Put late things first', 'The dashboard opens on what needs attention. Everything else is one filter away.'], ['Keep the hands still', 'Common actions happen in the row itself, without opening a page and coming back.']],
      end: 'My first job designing for people who know the tool better than I do. It taught me to listen.' },
    freelance: { name: 'Freelance', facts: ['Brand and product', 'UI/UX designer, remote', '2023 to 2024'],
      intro: 'Wireframes, prototypes and high-fidelity mockups for a range of remote clients. It built my research instincts and the habit of iterating fast.',
      steps: [['Bones first', 'A plain wireframe on day two, so the hard conversation happens while changes are still cheap.'], ['Then the skin', 'Type, colour and pictures arrive together on one real screen, not as a mood board.'], ['Hand over, not off', 'Files are named, components are labelled, and I stay around for the first build.']],
      end: 'Remote work made me write better. Most design problems were sentence problems.' },
  },
};
(() => {
  const S = window.SITE, all = q => document.querySelectorAll(q);
  all('[data-email]').forEach(a => { a.textContent = S.email; if (a.tagName === 'A') a.href = 'mailto:' + S.email; a.dataset.draft = ''; });
  all('[data-links]').forEach(n => { n.textContent = ''; S.links.forEach(([t, h]) => { const a = document.createElement('a'); a.href = h; a.textContent = t; a.rel = 'noopener'; a.target = '_blank'; a.dataset.draft = ''; n.append(a); }); });
  if (new URLSearchParams(location.search).has('draft')) document.documentElement.classList.add('show-draft');
})();
