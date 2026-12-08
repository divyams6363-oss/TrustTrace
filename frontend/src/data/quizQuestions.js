const quizQuestions = [
  {
    id: 'phishing-link',
    topic: 'Phishing',
    question: 'An unexpected message says your account will close unless you sign in through its link. What is the safest next step?',
    options: [
      'Open the link quickly to avoid losing access',
      'Visit the service using its official app or a saved address',
      'Reply and ask the sender to prove who they are',
      'Forward the message to a friend to test the link'
    ],
    answer: 1,
    explanation: 'Urgency is a common pressure tactic. Use a known, official route instead of a link in an unexpected message.'
  },
  {
    id: 'upi-collect',
    topic: 'UPI and payments',
    question: 'Someone says you must enter your UPI PIN to receive money. What should you remember?',
    options: [
      'A PIN is required for every incoming payment',
      'Share the PIN only if the caller is verified',
      'A UPI PIN authorises a payment; never enter it to receive money',
      'Use a temporary PIN sent by the caller'
    ],
    answer: 2,
    explanation: 'A UPI PIN is used to authorise payments from your account. Never disclose it or enter it to collect money.'
  },
  {
    id: 'otp',
    topic: 'OTP safety',
    question: 'A caller claiming to be from a bank asks you to read out an OTP. What should you do?',
    options: [
      'Share it if they know your name',
      'Share only the first few digits',
      'End the call and contact the bank using its official number',
      'Ask them to send a second OTP'
    ],
    answer: 2,
    explanation: 'One-time passwords can authorise account access or transactions. Never share them, even with someone claiming to represent your bank.'
  },
  {
    id: 'shopping-site',
    topic: 'Online shopping',
    question: 'A store offers a popular product at an unusually low price and accepts only direct transfers. What is a sensible response?',
    options: [
      'Pay immediately before the offer expires',
      'Check the seller independently and use a protected payment method',
      'Send a small test payment first',
      'Trust the site if it has a padlock icon'
    ],
    answer: 1,
    explanation: 'Unusually low prices and pressure to use irreversible payment methods are warning signs. HTTPS alone does not prove a shop is genuine.'
  },
  {
    id: 'job-offer',
    topic: 'Job scams',
    question: 'A recruiter asks you to pay a fee to secure a job interview. What should you do?',
    options: [
      'Pay if the recruiter promises reimbursement',
      'Ask for the payment link again',
      'Verify the employer independently and do not pay to secure the role',
      'Send your identity documents first'
    ],
    answer: 2,
    explanation: 'Requests for advance fees are a warning sign. Check the vacancy through the employer’s official website or contact channel.'
  },
  {
    id: 'password',
    topic: 'Password safety',
    question: 'Which practice best reduces the impact of a leaked password?',
    options: [
      'Reuse one memorable password everywhere',
      'Use a unique password for each account and enable multi-factor authentication',
      'Change one character in the same password for each site',
      'Store passwords in an unprotected note'
    ],
    answer: 1,
    explanation: 'Unique passwords prevent one service breach from unlocking other accounts. Multi-factor authentication adds another layer of protection.'
  },
  {
    id: 'social-engineering',
    topic: 'Social engineering',
    question: 'A person claiming to be technical support asks for remote access to your device unexpectedly. What is safest?',
    options: [
      'Allow access while watching the screen',
      'Install the software they recommend',
      'Decline and contact support through an independently verified channel',
      'Give access only after sharing your screen'
    ],
    answer: 2,
    explanation: 'Unsolicited requests for remote access can expose your files and accounts. Verify the request through an official contact method.'
  },
  {
    id: 'suspicious-domain',
    topic: 'Phishing',
    question: 'A sign-in page looks familiar, but its web address contains a misspelled brand name. What should you do?',
    options: [
      'Sign in if the logo looks correct',
      'Avoid entering information and open the official site another way',
      'Try a different password to check whether the page is real',
      'Share the address publicly to ask if it is safe'
    ],
    answer: 1,
    explanation: 'Lookalike domains can imitate trusted services. Do not enter credentials; navigate to the official address yourself.'
  }
]

export default quizQuestions
