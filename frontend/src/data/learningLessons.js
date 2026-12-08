const learningLessons = [
  {
    id: 'phishing',
    category: 'Phishing awareness',
    title: 'Spot a phishing message',
    summary: 'Recognise urgency, impersonation and suspicious links before responding.',
    readTime: '4 min',
    icon: 'mail',
    sections: [
      {
        heading: 'What to watch for',
        body: 'Phishing messages pretend to come from a trusted organisation or person. Look for unexpected requests, pressure to act immediately, unusual greetings, and links or attachments you were not expecting.'
      },
      {
        heading: 'Check the destination safely',
        body: 'Do not open an unexpected link just to inspect it. If a message claims there is an account problem, open the official app or type a known address yourself. Check the full sender address, not just the display name.'
      }
    ],
    takeaways: ['Pause when a message creates urgency.', 'Verify using a separate, trusted contact route.', 'Never provide passwords or one-time codes in response to a message.']
  },
  {
    id: 'upi',
    category: 'UPI and payment scams',
    title: 'Make digital payments safely',
    summary: 'Understand payment requests, collect requests and PIN safety.',
    readTime: '5 min',
    icon: 'wallet',
    sections: [
      {
        heading: 'Know what you are approving',
        body: 'Read the payment screen carefully before authorising. A collect request or approval prompt may send money from your account; it is not automatically a way to receive money.'
      },
      {
        heading: 'Keep your PIN private',
        body: 'A payment PIN authorises a transaction. No legitimate payer needs you to tell them your PIN or enter it to receive money. Reject unexpected requests and verify them with the person using a known number.'
      }
    ],
    takeaways: ['Read the amount and recipient before approving.', 'Never disclose a payment PIN or OTP.', 'Do not install remote-access apps at a caller’s request.']
  },
  {
    id: 'shopping',
    category: 'Fake shopping websites',
    title: 'Check a shop before buying',
    summary: 'Look beyond a polished website and unusually low prices.',
    readTime: '4 min',
    icon: 'shopping',
    sections: [
      {
        heading: 'Look for independent signals',
        body: 'Search for the seller independently, compare the domain spelling with the real brand, and review contact, return and delivery information. Reviews hosted only on the seller’s site are not independent verification.'
      },
      {
        heading: 'Choose safer payment options',
        body: 'Be cautious if a seller pressures you to pay by direct transfer, gift card or another hard-to-reverse method. A padlock or HTTPS connection protects a connection; it does not prove a shop is genuine.'
      }
    ],
    takeaways: ['Treat prices that seem too good to be true with caution.', 'Check the exact domain and independent seller information.', 'Prefer payment methods with clear buyer protections.']
  },
  {
    id: 'jobs',
    category: 'Job scams',
    title: 'Evaluate a job opportunity',
    summary: 'Identify advance-fee requests and verify recruiters independently.',
    readTime: '4 min',
    icon: 'briefcase',
    sections: [
      {
        heading: 'Be wary of upfront charges',
        body: 'Requests to pay for an interview, guaranteed placement, training or equipment through an unofficial channel deserve careful verification. A promise of reimbursement does not make an advance fee safe.'
      },
      {
        heading: 'Verify the offer',
        body: 'Find the company’s official careers page yourself and confirm that the role and recruiter are genuine. Avoid sending identity documents or financial details before you understand why they are needed and how they will be handled.'
      }
    ],
    takeaways: ['Verify vacancies through the employer’s official website.', 'Do not pay a fee to secure an interview or guaranteed role.', 'Protect identity and banking information during recruitment.']
  },
  {
    id: 'otp',
    category: 'OTP fraud',
    title: 'Keep one-time codes to yourself',
    summary: 'Learn why an OTP can unlock an account or authorise a transaction.',
    readTime: '3 min',
    icon: 'key',
    sections: [
      {
        heading: 'A code is a key',
        body: 'A one-time password may confirm a login, reset a password or authorise a transaction. Someone who persuades you to read it aloud may be trying to complete an action as you.'
      },
      {
        heading: 'If someone asks for a code',
        body: 'Do not share it with callers or message senders, even if they know personal details or claim to be support staff. End the conversation and contact the organisation using its official app or number.'
      }
    ],
    takeaways: ['Never read an OTP to another person.', 'Do not approve an action you did not initiate.', 'Contact the organisation through a trusted channel if concerned.']
  },
  {
    id: 'social-engineering',
    category: 'Social engineering',
    title: 'Recognise pressure and impersonation',
    summary: 'Respond calmly when someone uses fear, authority or secrecy.',
    readTime: '4 min',
    icon: 'users',
    sections: [
      {
        heading: 'Notice the pressure',
        body: 'Social engineering uses trust, fear, urgency or flattery to make people reveal information or take an unusual action. A caller may impersonate a colleague, official or support agent.'
      },
      {
        heading: 'Create a verification pause',
        body: 'Stop the conversation, do not use contact details they provide, and reach the person or organisation through a separate, known channel. Never install software or grant device access because of an unsolicited call.'
      }
    ],
    takeaways: ['Urgency is a reason to pause, not to skip checks.', 'Verify identity using a channel you find independently.', 'Do not grant unexpected remote access or share sensitive details.']
  },
  {
    id: 'passwords',
    category: 'Password safety',
    title: 'Build stronger account security',
    summary: 'Use unique passwords and a second verification factor.',
    readTime: '4 min',
    icon: 'lock',
    sections: [
      {
        heading: 'Make passwords unique',
        body: 'Reusing a password lets a breach on one service put other accounts at risk. Use a distinct, long password for each account; a reputable password manager can help you keep track of them.'
      },
      {
        heading: 'Add another layer',
        body: 'Enable multi-factor authentication where available, especially for email and financial accounts. Keep recovery methods up to date and never share authentication codes with someone who contacts you.'
      }
    ],
    takeaways: ['Use a unique password for every account.', 'Enable multi-factor authentication when offered.', 'Secure your email account because it can reset other passwords.']
  }
]

export default learningLessons
