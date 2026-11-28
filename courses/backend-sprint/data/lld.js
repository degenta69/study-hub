/* Low-level design track, part 1: objects, SOLID and design patterns.
   All code is TypeScript, written to be read aloud in an interview. */

S.tracks.splice(S.tracks.findIndex(t => t.id === 'sd') + 1, 0, { id: 'lld', name: 'Low-level design', blurb: 'Classes, SOLID, design patterns and machine-coding problems (parking lot, LRU, Splitwise, booking, payments) in TypeScript.' });
S.lessons['sd-lld'].track = 'lld';
S.lessons['sd-lld'].title = 'The LLD round and code review';

L('lld-oop', {
  track: 'lld',
  title: 'Objects and classes from zero',
  why: 'Every LLD and machine-coding round assumes you can model a problem as objects with clear jobs. Interviewers listen for encapsulation, interfaces and composition.',
  topics: [
    {
      t: 'Class, object and encapsulation',
      k: 'A class is a cookie cutter; an object is one cookie. Encapsulation is a piggy bank: you can put money in through the slot, but you cannot reach in and change the amount directly.',
      simple: [
        'A class describes data (fields) and behaviour (methods) that belong together.',
        'An object is one instance with its own data: two Wallet objects have two separate balances.',
        'Encapsulation means the object protects its own rules: fields are private, and the only way to change them is through methods that check the rules.',
        'In TypeScript, use private (or #private) fields and readonly where a value never changes.',
        'The test: can any other code put this object into an invalid state? If yes, encapsulation is broken.'
      ],
      code: `class Wallet {
  private balanceInPaise = 0;

  constructor(readonly ownerId: string) {}

  deposit(amountInPaise: number): void {
    if (amountInPaise <= 0) {
      throw new Error('Deposit must be positive');
    }
    this.balanceInPaise += amountInPaise;
  }

  withdraw(amountInPaise: number): void {
    if (amountInPaise > this.balanceInPaise) {
      throw new Error('Insufficient balance');
    }
    this.balanceInPaise -= amountInPaise;
  }

  getBalance(): number {
    return this.balanceInPaise;
  }
}`,
      say: 'I keep fields private and expose behaviour, not data: withdraw() checks the rule itself, so no caller can make the balance negative. The object is always valid after any method call.',
      deep: {
        pic: 'An ATM. You never open the cash box yourself; you ask the machine, and the machine checks your PIN and balance before giving money. The cash box is private; the buttons are the public methods.',
        how: ['Public methods are a promise to other code; private fields can change freely without breaking callers.', 'Validation lives next to the data it protects, so it cannot be forgotten in one of ten call sites.', '"Tell, don\'t ask": call wallet.withdraw(500) instead of reading the balance, checking it outside, and setting it.'],
        ex: 'If wallet.balance were public, a refund handler could write wallet.balance = wallet.balance + refund twice on a retry. With deposit() you can later add an idempotency check in one place.',
        trade: ['More methods to write than plain objects; worth it for anything with rules (money, stock, status), overkill for simple data bags (DTOs).']
      },
      trap: 'Making every field public with getters and setters for all of them. That is still no encapsulation: the rules live outside.'
    },
    {
      t: 'Abstraction and interfaces',
      k: 'You drive any car with a steering wheel and two pedals; you do not need to know whether the engine is petrol or electric. The pedals are the interface.',
      simple: [
        'Abstraction hides how something works and shows only what it does.',
        'In TypeScript an interface lists the methods a thing must have, with no code inside.',
        'Code that depends on the interface works with any class that implements it: Razorpay, Stripe, or a fake for tests.',
        'Name interfaces after the role (PaymentGateway, Notifier), not the vendor.',
        'Keep interfaces small: only what callers actually need.'
      ],
      code: `interface Notifier {
  send(userId: string, message: string): Promise<void>;
}

class SmsNotifier implements Notifier {
  async send(userId: string, message: string): Promise<void> {
    // call the SMS provider here
  }
}

class FakeNotifier implements Notifier {
  sent: string[] = [];

  async send(userId: string, message: string): Promise<void> {
    this.sent.push(userId + ': ' + message);
  }
}`,
      say: 'I program against interfaces such as Notifier or PaymentGateway, so the business logic does not know which vendor it uses, and tests can pass a fake implementation.',
      deep: {
        pic: 'A wall socket. Any appliance with the right plug works: kettle, laptop, phone charger. The socket does not care what is plugged in. The plug shape is the interface.',
        how: ['TypeScript interfaces exist only at compile time; at runtime it is duck typing, so an object with the right methods fits.', 'Abstract classes can hold shared code plus abstract methods; interfaces hold none. Prefer interfaces unless you really share code.', 'Abstraction is about choosing what to hide: the caller of Notifier should not know about retries or provider tokens.'],
        ex: 'In a payments service, OrderService calls gateway.createPayment(). Switching from one provider to another means writing one new class, and OrderService does not change.',
        trade: ['Interfaces with one implementation forever add a file and a jump; add them at real boundaries (external services, storage, things you fake in tests).']
      },
      trap: 'An interface that copies a vendor SDK method for method. Model what your business needs, then adapt the vendor to it.'
    },
    {
      t: 'Inheritance vs composition',
      k: 'Inheritance: "a sparrow is a bird", so it gets everything a bird has. Composition: "a car has an engine", so you can swap the engine. Most real designs are better built from parts than from family trees.',
      simple: [
        'Inheritance (extends) means "is a": the child class gets the parent\'s fields and methods.',
        'Composition means "has a": the class holds other objects and asks them to do work.',
        'Deep inheritance trees break easily: a change in the parent ripples into every child.',
        'Prefer composition: inject the parts (a FeeCalculator, a Notifier) through the constructor.',
        'Use inheritance for true, stable "is a" relationships with shared behaviour, and keep it to one or two levels.'
      ],
      dia: {
        w: 680, h: 250,
        classes: [
          { id: 'svc', name: 'CheckoutService', x: 230, y: 20, w: 220, f: ['- fees: FeeCalculator', '- notifier: Notifier'], m: ['+ checkout(cart): Order'], note: 'Composed of parts it receives in the constructor. To change how fees work, pass a different FeeCalculator; the service itself does not change.' },
          { id: 'fee', name: 'FeeCalculator', kind: 'interface', x: 20, y: 150, w: 200, m: ['+ feeFor(amount): number'], note: 'A role, not a vendor. Any class with feeFor() fits.' },
          { id: 'flat', name: 'FlatFee', x: 20, y: 215, w: 120, note: 'One way to calculate fees.' },
          { id: 'pct', name: 'PercentFee', x: 150, y: 215, w: 120, note: 'Another way. Swappable at runtime.' },
          { id: 'not', name: 'Notifier', kind: 'interface', x: 450, y: 150, w: 200, m: ['+ send(user, msg)'], note: 'Email, SMS or a fake in tests.' }
        ],
        rels: [
          { a: 'svc', b: 'fee', type: 'has' },
          { a: 'svc', b: 'not', type: 'has' },
          { a: 'flat', b: 'fee', type: 'implements' },
          { a: 'pct', b: 'fee', type: 'implements' }
        ]
      },
      say: 'I favour composition over inheritance: the service receives its collaborators through the constructor, which keeps classes small, lets me swap behaviour, and makes testing easy. I use inheritance only for a real, stable "is a" relationship.',
      deep: {
        pic: 'Lego vs a carved wooden toy. A carved toy (inheritance) is one solid piece: to change the arm you recarve the whole figure. Lego (composition) lets you pop off the arm and click on a different one.',
        how: ['The "fragile base class" problem: adding a method to a parent can clash with or change every subclass.', 'Inheritance fixes the relationship at compile time; composition lets you choose the parts at runtime.', 'Mixins and deep hierarchies in JavaScript are hard to follow; plain objects plus interfaces stay readable.'],
        ex: 'A classic mistake: class Penguin extends Bird with fly() throwing an error. Better: Bird has a MovementStrategy, and penguins get Swim instead of Fly.',
        trade: ['Composition means more small objects and wiring code (often a factory or DI container); inheritance is shorter when the hierarchy is genuinely simple.']
      },
      trap: 'Using inheritance just to reuse a helper method. Put the helper in its own class or function and call it.'
    },
    {
      t: 'Polymorphism',
      k: 'You say "speak!" to a dog, a cat and a parrot. Each answers in its own way. You did not need three different commands.',
      simple: [
        'Polymorphism means one call, many behaviours: the same method name does the right thing for each type.',
        'With interfaces, the caller just calls notifier.send(); which class runs is decided at runtime.',
        'It replaces long if/else or switch chains on a "type" field.',
        'When a new type arrives, you add a class, not another branch in ten places.'
      ],
      code: `interface DiscountRule {
  apply(totalInPaise: number): number;
}

class NoDiscount implements DiscountRule {
  apply(totalInPaise: number): number {
    return totalInPaise;
  }
}

class FestivalDiscount implements DiscountRule {
  apply(totalInPaise: number): number {
    const discount = Math.round(totalInPaise * 0.1);
    return totalInPaise - discount;
  }
}

function finalPrice(total: number, rule: DiscountRule): number {
  return rule.apply(total);
}`,
      say: 'Instead of a switch on type in every method, each type implements the same interface and the caller just calls the method. New behaviour means a new class, which is the open/closed principle in practice.',
      trap: 'A switch on type repeated in many places. Each new type means hunting down every switch.'
    },
    {
      t: 'Reading and drawing a class diagram',
      k: 'A class diagram is a map of who is who and who knows whom. Boxes are classes; lines say "is a", "has a" or "uses".',
      simple: [
        'Each box has three parts: the name, the fields, the methods. + means public, - means private.',
        'Hollow triangle arrow: inheritance or implements ("is a").',
        'Filled diamond on the owner\'s side: composition ("has a", the part lives and dies with the owner).',
        'Dashed arrow: a dependency ("uses" for a moment, e.g. as a parameter).',
        'In interviews draw only the main 5 to 8 classes and the key methods. Tap the classes below to see each job.'
      ],
      dia: {
        w: 700, h: 300,
        classes: [
          { id: 'order', name: 'Order', x: 250, y: 20, w: 200, f: ['- id: string', '- items: OrderItem[]', '- status: OrderStatus'], m: ['+ total(): number', '+ markPaid(): void'], note: 'The main entity. It owns its items and protects its status rules.' },
          { id: 'item', name: 'OrderItem', x: 20, y: 40, w: 180, f: ['- productId', '- qty', '- priceInPaise'], note: 'Composed into Order: an item has no meaning without its order (filled diamond).' },
          { id: 'cust', name: 'Customer', x: 500, y: 40, w: 170, f: ['- id', '- email'], note: 'Associated with Order, but exists on its own.' },
          { id: 'repo', name: 'OrderRepository', kind: 'interface', x: 40, y: 200, w: 220, m: ['+ save(order)', '+ findById(id)'], note: 'Hides how orders are stored (Postgres, in memory for tests).' },
          { id: 'svc', name: 'OrderService', x: 300, y: 200, w: 190, m: ['+ placeOrder(input)'], note: 'Coordinates the use case: builds an Order, saves it via the repository.' },
          { id: 'pg', name: 'PgOrderRepository', x: 40, y: 290, w: 220, note: 'One implementation of the repository interface.' }
        ],
        rels: [
          { a: 'order', b: 'item', type: 'has', label: '1..*' },
          { a: 'order', b: 'cust', type: 'uses', label: 'placed by' },
          { a: 'svc', b: 'repo', type: 'uses' },
          { a: 'svc', b: 'order', type: 'uses', label: 'creates' },
          { a: 'pg', b: 'repo', type: 'implements' }
        ]
      },
      say: 'I draw the core entities with their key fields, the service that runs the use case, and interfaces at the boundaries such as repositories and gateways. Then I mark relationships: composition for parts owned by the entity, interfaces where I expect to swap implementations.',
      trap: 'Drawing 20 classes with every getter. The interviewer wants to see the important boundaries and relationships, then code.'
    }
  ],
  qs: [
    ['What is encapsulation, in one sentence?', 'An object keeps its data private and only lets it change through methods that enforce its rules, so it can never be put into an invalid state from outside.'],
    ['Interface vs abstract class in TypeScript?', 'An interface is only a shape, erased at runtime, and a class can implement many. An abstract class can contain shared code and state, and a class can extend only one. I default to interfaces and use an abstract class when there is real shared code.'],
    ['Why prefer composition over inheritance?', 'Composition keeps classes small and loosely coupled, lets me swap parts at runtime and in tests, and avoids fragile base classes. Inheritance ties child to parent at compile time.'],
    ['Give an example of polymorphism you have used.', 'Payment providers behind one PaymentGateway interface: the order flow calls createPayment(), and the provider chosen at runtime decides how it is done.'],
    ['What does a filled diamond mean in a class diagram?', 'Composition: the whole owns the part, and the part\'s lifetime is tied to the whole, like OrderItem inside Order.']
  ],
  res: [['TypeScript handbook: Classes', 'https://www.typescriptlang.org/docs/handbook/2/classes.html'], ['Refactoring.Guru: What is a design pattern', 'https://refactoring.guru/design-patterns/what-is-pattern']]
});

L('lld-solid', {
  track: 'lld',
  title: 'SOLID, with payment examples',
  why: 'SOLID is the vocabulary interviewers use to judge whether your classes will survive change. Saying the principle and showing a before/after in code is what scores.',
  topics: [
    {
      t: 'S: Single responsibility',
      k: 'A chef cooks, a cashier takes money. If the chef also handles money, every change to the menu risks breaking the till.',
      simple: [
        'A class should have one reason to change: one job, one owner.',
        'Test: describe the class in one sentence without "and".',
        'A PaymentService that validates input, calls the provider, writes SQL, sends emails and formats PDFs has five reasons to change.',
        'Split by responsibility: validator, gateway, repository, notifier, receipt renderer; a small service coordinates them.'
      ],
      code: `// Before: one class, many jobs
class PaymentService {
  async pay(input: PayInput) {
    // validate, call provider, run SQL, send email, build PDF ...
  }
}

// After: one job each, a thin coordinator
class PayUseCase {
  constructor(
    private validator: PayValidator,
    private gateway: PaymentGateway,
    private payments: PaymentRepository,
    private notifier: Notifier
  ) {}

  async execute(input: PayInput): Promise<Payment> {
    this.validator.check(input);
    const result = await this.gateway.createPayment(input);
    const payment = await this.payments.save(result);
    await this.notifier.send(input.userId, 'Payment received');
    return payment;
  }
}`,
      say: 'Single responsibility means one reason to change. I keep validation, provider calls, persistence and notifications in separate classes, and a small use-case class coordinates them.',
      deep: {
        pic: 'A Swiss army knife is handy on a hike, but in a kitchen you want separate knives: when the bread knife gets blunt, you sharpen it without touching the others.',
        how: ['"Reason to change" usually means a different person or team: finance changes fee rules, marketing changes email text.', 'Small classes are easier to test: the validator needs no database, the gateway can be faked.', 'Do not split to the point of one method per class; group things that always change together.'],
        ex: 'When the email template changed in a monolithic PaymentService, a bug in the edit broke refunds. After splitting, the email change touched only the notifier.',
        trade: ['More files and wiring; worth it once a class passes a couple of hundred lines or mixes I/O with rules.']
      },
      trap: 'Calling a class "Manager" or "Helper": it usually means it has no single job.'
    },
    {
      t: 'O: Open for extension, closed for modification',
      k: 'A power strip: to add a new appliance you plug it in. You do not rewire the wall.',
      simple: [
        'Add new behaviour by adding code, not by editing working code.',
        'The usual tool: an interface plus a registry or map of implementations.',
        'A switch on provider name in five places violates it; a map from name to gateway does not.',
        'Apply it where change is likely (providers, fee rules, notification channels), not everywhere.'
      ],
      code: `interface FeeRule {
  matches(method: string): boolean;
  feeFor(amountInPaise: number): number;
}

class UpiFee implements FeeRule {
  matches(method: string) { return method === 'UPI'; }
  feeFor() { return 0; }
}

class CardFee implements FeeRule {
  matches(method: string) { return method === 'CARD'; }
  feeFor(amountInPaise: number) { return Math.round(amountInPaise * 0.02); }
}

class FeeCalculator {
  constructor(private rules: FeeRule[]) {}

  feeFor(method: string, amountInPaise: number): number {
    const rule = this.rules.find(r => r.matches(method));
    if (!rule) {
      throw new Error('No fee rule for ' + method);
    }
    return rule.feeFor(amountInPaise);
  }
}
// Adding wallets = one new class passed into the list. FeeCalculator is untouched.`,
      say: 'New payment methods are new FeeRule classes registered in a list; the calculator never changes. That is open/closed: extend by adding, not by editing tested code.',
      trap: 'Building plug-in systems for things that never change. Wait until the second or third variation appears.'
    },
    {
      t: 'L: Liskov substitution',
      k: 'If someone promises "any pen will do", a pen that explodes when you click it is not really a pen.',
      simple: [
        'A subclass must work anywhere its parent is expected, without surprising the caller.',
        'Red flags: an override that throws "not supported", ignores input, or needs a stricter input than the parent.',
        'Classic example: Square extends Rectangle breaks when a caller sets width and height separately.',
        'Fix by changing the hierarchy: two separate types behind a smaller shared interface.'
      ],
      code: `// Breaks Liskov: callers of Gateway expect refund() to work
class CashOnDeliveryGateway implements PaymentGateway {
  async refund(): Promise<RefundResult> {
    throw new Error('Not supported');
  }
}

// Better: split the capability
interface PaymentGateway {
  createPayment(input: CreatePaymentInput): Promise<PaymentResult>;
}

interface RefundableGateway extends PaymentGateway {
  refund(input: RefundInput): Promise<RefundResult>;
}`,
      say: 'Liskov means a subtype must honour the parent\'s promises. If an implementation has to throw "not supported", the interface is too big, so I split capabilities, for example a separate RefundableGateway.',
      trap: 'Using instanceof checks to work around a subtype that behaves differently: a sign the hierarchy is wrong.'
    },
    {
      t: 'I: Interface segregation',
      k: 'A TV remote with 80 buttons when you only use 5. Better: a simple remote for most people, an advanced one for those who need it.',
      simple: [
        'Clients should not depend on methods they do not use.',
        'Many small, role-based interfaces beat one big "do everything" interface.',
        'A report job that only reads payments should depend on PaymentReader, not on a repository that can also delete.',
        'This also makes fakes in tests tiny.'
      ],
      code: `interface PaymentReader {
  findById(id: string): Promise<Payment | null>;
  listBySeller(sellerId: string, day: string): Promise<Payment[]>;
}

interface PaymentWriter {
  save(payment: Payment): Promise<void>;
}

class PgPaymentRepository implements PaymentReader, PaymentWriter {
  // one class can still implement both
}

class SettlementReport {
  constructor(private payments: PaymentReader) {}
}`,
      say: 'I split interfaces by role, such as PaymentReader and PaymentWriter, so each consumer depends only on what it uses. One class can still implement both.',
      trap: 'One giant IRepository with 30 methods that every fake must implement.'
    },
    {
      t: 'D: Dependency inversion',
      k: 'A lamp should not be soldered to the wall wiring; both should agree on a plug. Then you can move the lamp or change the wiring freely.',
      simple: [
        'High-level business rules should not depend on low-level details like a specific database or SDK.',
        'Both depend on an abstraction (an interface) that the business layer owns.',
        'In practice: pass dependencies in through the constructor (dependency injection) instead of calling new inside.',
        'Wire the real implementations in one place at startup (the "composition root").',
        'Payoff: tests use fakes, and vendors can be swapped.'
      ],
      dia: {
        w: 640, h: 230,
        classes: [
          { id: 'uc', name: 'RefundUseCase', x: 30, y: 30, w: 200, m: ['+ execute(paymentId)'], note: 'Business logic. It only knows the interfaces, never Razorpay or Postgres.' },
          { id: 'gw', name: 'RefundGateway', kind: 'interface', x: 300, y: 20, w: 300, m: ['+ refund(ref, amount)'], note: 'Owned by the business layer. Describes what the business needs.' },
          { id: 'rp', name: 'PaymentRepository', kind: 'interface', x: 300, y: 100, w: 300, m: ['+ findById(id)'], note: 'Storage abstraction, also owned by the business layer.' },
          { id: 'rz', name: 'RazorpayRefundGateway', x: 300, y: 180, w: 190, note: 'Low-level detail. It depends on the interface (implements it), not the other way round: the dependency is inverted.' },
          { id: 'pg', name: 'PgPaymentRepository', x: 30, y: 180, w: 200, note: 'Another detail plugged in at startup.' }
        ],
        rels: [
          { a: 'uc', b: 'gw', type: 'uses' },
          { a: 'uc', b: 'rp', type: 'uses' },
          { a: 'rz', b: 'gw', type: 'implements' },
          { a: 'pg', b: 'rp', type: 'implements' }
        ]
      },
      code: `// composition root: the only place that knows concrete classes
const refundUseCase = new RefundUseCase(
  new RazorpayRefundGateway(config.razorpay),
  new PgPaymentRepository(pool)
);

// in tests
const useCase = new RefundUseCase(new FakeRefundGateway(), new InMemoryPaymentRepository());`,
      say: 'Business code depends on interfaces it owns, and infrastructure implements them. I inject dependencies through constructors and wire real ones in a single composition root, so tests use fakes and swapping a provider touches one class.',
      deep: {
        pic: 'A restaurant writes its own order form (the interface). Any supplier who can fill that form can deliver. The restaurant does not reorganise its kitchen for each supplier.',
        how: ['"Inversion": normally high-level code imports low-level code; here the low-level adapter imports the high-level interface.', 'In Node, plain constructor injection is enough; NestJS adds a container that does the wiring for you.', 'Avoid "service locator" globals; explicit constructor parameters make dependencies visible.'],
        ex: 'During a provider migration, a new adapter implemented the same RefundGateway, was tested against the sandbox, then switched by config, with no edits in refund logic.',
        trade: ['An extra layer of interfaces and wiring; skip it for scripts and tiny services, use it at I/O boundaries in anything long-lived.']
      },
      trap: 'Saying "dependency injection" but still doing new RazorpayClient() inside the business class.'
    }
  ],
  qs: [
    ['Explain SOLID in one line each.', 'S: one reason to change. O: extend by adding code, not editing it. L: subtypes keep the parent\'s promises. I: small role-based interfaces. D: business code depends on abstractions it owns; details implement them.'],
    ['How do you know a class breaks single responsibility?', 'You cannot describe it without "and", it changes for unrelated reasons, or its tests need a database, an SMTP server and a provider sandbox at once.'],
    ['What is a composition root?', 'The one place at startup where concrete classes are created and injected into the objects that need them. Everything else receives dependencies through constructors.'],
    ['Give a Liskov violation.', 'A gateway implementation whose refund() throws "not supported", or Square extending Rectangle. Fix it by splitting interfaces or not using inheritance.'],
    ['Is SOLID always worth it?', 'No. Apply it at boundaries that change or need testing. Over-abstracting a small script adds indirection without benefit.']
  ],
  res: [['Refactoring.Guru: Design principles', 'https://refactoring.guru/design-patterns/principles'], ['Martin Fowler: Inversion of Control Containers and DI', 'https://martinfowler.com/articles/injection.html']]
});

L('lld-patterns-a', {
  track: 'lld',
  title: 'Patterns that build and wrap objects',
  why: 'Factory, Builder, Singleton, Adapter, Decorator and Facade come up constantly in LLD rounds and in real Node codebases (SDK wrappers, retry wrappers, config).',
  topics: [
    {
      t: 'Factory: decide which class to create',
      k: 'You order "a pizza" at the counter; the kitchen decides which oven and recipe to use. You never build the pizza yourself.',
      simple: [
        'A factory is a function or class whose job is to create the right object.',
        'Callers ask for "a gateway for INR cards" and get back something that implements PaymentGateway.',
        'The creation rules (config, country, feature flags) live in one place.',
        'A registry map (name → constructor) keeps it open for extension.'
      ],
      code: `type GatewayName = 'razorpay' | 'stripe';

class GatewayFactory {
  private builders = new Map<GatewayName, () => PaymentGateway>();

  register(name: GatewayName, build: () => PaymentGateway): void {
    this.builders.set(name, build);
  }

  forCountry(country: string): PaymentGateway {
    const name: GatewayName = country === 'IN' ? 'razorpay' : 'stripe';
    const build = this.builders.get(name);
    if (!build) {
      throw new Error('Gateway not registered: ' + name);
    }
    return build();
  }
}`,
      say: 'I use a factory when choosing the implementation depends on runtime data such as country or config. A registry of builders keeps the factory open for new providers.',
      trap: 'A factory that just wraps new with no decision in it. Only add one when there is a choice to make.'
    },
    {
      t: 'Builder: create complex objects step by step',
      k: 'Ordering a sandwich at a counter: bread, then filling, then sauce, then "done". You do not have to say everything in one breath.',
      simple: [
        'Useful when an object has many optional parts and some combinations are invalid.',
        'Each method sets one part and returns the builder, so calls chain.',
        'build() checks the whole object once and returns an immutable result.',
        'In TypeScript, an options object often replaces a builder; use a builder when validation across fields matters.'
      ],
      code: `class PayoutRequestBuilder {
  private sellerId?: string;
  private amountInPaise?: number;
  private currency = 'INR';
  private note = '';

  forSeller(id: string) { this.sellerId = id; return this; }
  amount(paise: number) { this.amountInPaise = paise; return this; }
  inCurrency(code: string) { this.currency = code; return this; }
  withNote(text: string) { this.note = text; return this; }

  build(): PayoutRequest {
    if (!this.sellerId || !this.amountInPaise) {
      throw new Error('Seller and amount are required');
    }
    return Object.freeze({
      sellerId: this.sellerId,
      amountInPaise: this.amountInPaise,
      currency: this.currency,
      note: this.note
    });
  }
}

const request = new PayoutRequestBuilder().forSeller('s1').amount(50000).build();`,
      say: 'A builder makes construction of objects with many optional fields readable and validates the combination once in build(). In TypeScript I often use a typed options object instead, unless cross-field validation is needed.',
      trap: 'A builder for an object with three required fields: a constructor is clearer.'
    },
    {
      t: 'Singleton, and the Node version of it',
      k: 'A school has one principal. Everyone who needs the principal goes to the same person.',
      simple: [
        'Singleton means exactly one instance shared by everyone, e.g. one database pool or one config object.',
        'In Node, a module is evaluated once and cached, so exporting an instance from a module is already a singleton per process.',
        'With cluster or several pods there is one instance per process, not one in the whole system.',
        'Downsides: hidden global state, hard to replace in tests. Prefer creating it once at startup and injecting it.'
      ],
      code: `// db.ts: Node caches modules, so every importer gets this same pool
import { Pool } from 'pg';

export const pool = new Pool({ max: 10 });

// Better for testing: create once in the composition root and pass it in
const repository = new PgOrderRepository(pool);`,
      say: 'In Node a module-level instance is effectively a singleton per process, which suits a connection pool or logger. I still inject it rather than importing it everywhere, so tests can use a fake, and I remember it is one per process, not per cluster.',
      deep: {
        pic: 'One kettle per office floor. Everyone on the floor shares it, but the building has ten floors, so there are ten kettles, not one.',
        how: ['require/import caches by resolved file path; two copies of a package in node_modules can create two "singletons".', 'Global singletons make test order matter: one test changes state, another breaks.', 'For truly global uniqueness (one cron runner across pods) you need a lock or leader election, not a singleton.'],
        ex: 'A payout cron implemented as a singleton class still ran on every pod, because each pod had its own "single" instance. The fix was a database lease.',
        trade: ['Convenient for shared resources; costly for testability and hidden coupling.']
      },
      trap: 'Thinking a singleton guarantees one instance across all servers.'
    },
    {
      t: 'Adapter: make a foreign API fit your interface',
      k: 'A travel plug adapter: your Indian charger, a UK socket. The adapter changes the shape, not the electricity.',
      simple: [
        'Your code defines the interface it wants (PaymentGateway).',
        'Each vendor SDK has its own method names, units and error formats.',
        'An adapter class implements your interface and translates: rupees to paise, vendor status to your status, vendor errors to your error types.',
        'Vendor quirks stay inside the adapter; the rest of the code never sees them.'
      ],
      dia: {
        w: 660, h: 230,
        classes: [
          { id: 'svc', name: 'CheckoutService', x: 20, y: 30, w: 180, note: 'Talks only to PaymentGateway.' },
          { id: 'pg', name: 'PaymentGateway', kind: 'interface', x: 240, y: 20, w: 240, m: ['+ createPayment(input)', '+ getStatus(ref)'], note: 'The shape your business wants, in your units and statuses.' },
          { id: 'ra', name: 'RazorpayAdapter', x: 150, y: 150, w: 180, m: ['+ createPayment(input)'], note: 'Translates your calls into the Razorpay SDK: field names, amount units, status mapping, error mapping.' },
          { id: 'sa', name: 'StripeAdapter', x: 380, y: 150, w: 170, m: ['+ createPayment(input)'], note: 'Same interface, different translation.' },
          { id: 'rsdk', name: 'Razorpay SDK', x: 150, y: 225, w: 180, note: 'Third-party code you do not control.' }
        ],
        rels: [
          { a: 'svc', b: 'pg', type: 'uses' },
          { a: 'ra', b: 'pg', type: 'implements' },
          { a: 'sa', b: 'pg', type: 'implements' },
          { a: 'ra', b: 'rsdk', type: 'has' }
        ]
      },
      code: `class RazorpayAdapter implements PaymentGateway {
  constructor(private client: RazorpayClient) {}

  async createPayment(input: CreatePaymentInput): Promise<PaymentResult> {
    const order = await this.client.orders.create({
      amount: input.amountInPaise,
      currency: input.currency,
      receipt: input.idempotencyKey
    });
    return { providerRef: order.id, status: this.toStatus(order.status) };
  }

  private toStatus(vendorStatus: string): PaymentStatus {
    if (vendorStatus === 'paid') return 'CAPTURED';
    if (vendorStatus === 'attempted') return 'PENDING';
    return 'CREATED';
  }
}`,
      say: 'Each provider gets an adapter that implements our PaymentGateway interface and maps units, statuses and errors. Provider quirks stay in one class, and the business logic is provider-agnostic.',
      trap: 'Letting vendor status strings like "paid" leak into your database and business rules.'
    },
    {
      t: 'Decorator: add behaviour by wrapping',
      k: 'Gift wrapping: the gift is the same, but now it has paper, then a ribbon, then a card. Each layer adds something without changing the gift.',
      simple: [
        'A decorator implements the same interface as the object it wraps and calls through to it.',
        'Before or after the call it adds something: retry, timing, logging, caching, metrics.',
        'Layers stack: new Retry(new Timing(new RazorpayAdapter(...))).',
        'Express middleware and higher-order functions are the same idea.'
      ],
      code: `class RetryingGateway implements PaymentGateway {
  constructor(private inner: PaymentGateway, private maxAttempts: number) {}

  async getStatus(ref: string): Promise<PaymentStatus> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        return await this.inner.getStatus(ref);
      } catch (error) {
        lastError = error;
        if (attempt < this.maxAttempts) {
          // exponential backoff plus random jitter; no wait after the last try
          const waitMs = 200 * 2 ** (attempt - 1) + Math.random() * 100;
          await new Promise(resolve => setTimeout(resolve, waitMs));
        }
      }
    }
    throw lastError;
  }

  async createPayment(input: CreatePaymentInput): Promise<PaymentResult> {
    // Not retried here; retry createPayment only if the provider honours our idempotency key
    return this.inner.createPayment(input);
  }
}

const gateway = new RetryingGateway(new RazorpayAdapter(client), 3);`,
      say: 'I add cross-cutting behaviour like retries, timing and caching with decorators that implement the same interface and wrap the real one, so the core class stays focused and the extras can be stacked or removed.',
      trap: 'Retrying non-idempotent calls inside a decorator. Only retry what is safe, or pass an idempotency key.'
    },
    {
      t: 'Facade: one simple door to a complex system',
      k: 'A hotel reception. You ask for a taxi, a wake-up call and dinner; the receptionist talks to the drivers, the phone system and the kitchen for you.',
      simple: [
        'A facade gives a simple method that hides several subsystems.',
        'Example: checkout.placeOrder() calls inventory, pricing, payment and notification services.',
        'It reduces what callers need to know; it does not add new behaviour.',
        'Keep it thin: if it starts holding business rules, it is becoming a "god class".'
      ],
      say: 'A facade such as CheckoutFacade gives controllers one call that orchestrates inventory, pricing and payments, so the HTTP layer stays thin. I keep business rules in the domain services, not in the facade.',
      trap: 'Confusing Facade with Adapter: Adapter changes one interface into another; Facade simplifies many.'
    }
  ],
  qs: [
    ['Adapter vs Decorator vs Facade?', 'Adapter converts one interface to another (vendor SDK to your gateway). Decorator keeps the same interface and adds behaviour (retry, logging). Facade offers one simple entry point over several subsystems.'],
    ['How is a singleton made in Node, and what is the catch?', 'Export an instance from a module: modules are cached, so it is one per process. With several processes or pods there are several instances, and global state makes tests harder.'],
    ['When would you use a Builder in TypeScript?', 'When an object has many optional parts and the combination needs validation. Otherwise a typed options object is simpler.'],
    ['How would you add retries to every provider call without editing each adapter?', 'Wrap the gateway in a RetryingGateway decorator that implements the same interface, retries only idempotent or keyed calls, and uses exponential backoff with jitter.'],
    ['What goes in a factory?', 'The decision of which concrete class to create from runtime data, usually backed by a registry so new implementations can be added without editing it.']
  ],
  res: [['Refactoring.Guru: Creational patterns', 'https://refactoring.guru/design-patterns/creational-patterns'], ['Refactoring.Guru: Structural patterns', 'https://refactoring.guru/design-patterns/structural-patterns']]
});

L('lld-patterns-b', {
  track: 'lld',
  title: 'Patterns for behaviour',
  why: 'Strategy, Observer, State, Command and Chain of Responsibility are how you keep business rules swappable and flows readable; they are the patterns interviewers most often expect you to reach for.',
  topics: [
    {
      t: 'Strategy: swap the algorithm',
      k: 'Getting to the airport: car, metro or auto. The goal is the same; the way changes. You pick the way at the last minute.',
      simple: [
        'Define one interface for a family of algorithms (pricing, routing, settlement schedule).',
        'Each algorithm is its own small class.',
        'The context object holds a strategy and calls it; it does not know which one.',
        'Choose the strategy at runtime from config, user type or country.',
        'Difference from State: in Strategy the caller chooses; in State the object switches itself.'
      ],
      code: `interface SplitStrategy {
  split(totalInPaise: number, people: string[]): Map<string, number>;
}

class EqualSplit implements SplitStrategy {
  split(totalInPaise: number, people: string[]): Map<string, number> {
    const result = new Map<string, number>();
    const share = Math.floor(totalInPaise / people.length);
    let remainder = totalInPaise - share * people.length;
    for (const person of people) {
      const extra = remainder > 0 ? 1 : 0;
      result.set(person, share + extra);
      remainder -= extra;
    }
    return result;
  }
}`,
      say: 'Strategy puts each variant of an algorithm behind one interface, so the calling code stays the same and I can choose or add variants without editing it. Pricing rules, split rules and retry policies are typical.',
      trap: 'A strategy interface with one implementation and no plan for a second: just write the function.'
    },
    {
      t: 'Observer: tell everyone who cares',
      k: 'A YouTube channel. You subscribe once; every new video, you get a notification. The channel does not need to know who you are.',
      simple: [
        'A subject keeps a list of listeners and notifies them when something happens.',
        'In Node this is EventEmitter; across services it becomes pub/sub (Kafka, SNS).',
        'Example: PaymentCaptured → send receipt, credit loyalty points, update analytics.',
        'The payment code does not import the email or loyalty code: low coupling.',
        'Watch out: in-process listeners run in the same process; if it crashes, events are lost. For must-not-lose events, use an outbox and a queue.'
      ],
      code: `import { EventEmitter } from 'node:events';

type PaymentCaptured = { paymentId: string; userId: string; amountInPaise: number };

const domainEvents = new EventEmitter();

domainEvents.on('payment.captured', async (event: PaymentCaptured) => {
  await receiptService.send(event.userId, event.paymentId);
});

domainEvents.on('payment.captured', async (event: PaymentCaptured) => {
  await loyaltyService.credit(event.userId, event.amountInPaise);
});

// in the payment flow, after the status is safely saved:
domainEvents.emit('payment.captured', { paymentId, userId, amountInPaise });`,
      say: 'Observer decouples the thing that happened from the reactions to it. In one process that is an EventEmitter; for events that must survive crashes I write them to an outbox and publish to a queue, with idempotent consumers.',
      deep: {
        pic: 'A wedding announcement in the newspaper. The family publishes once; whoever reads it reacts (sends gifts, plans travel). The family does not phone each relative.',
        how: ['EventEmitter calls listeners synchronously in order; async listeners\' errors must be caught or they become unhandled rejections.', 'Listeners added and never removed leak memory (the "MaxListenersExceeded" warning).', 'Across services the same idea becomes pub/sub; delivery is at-least-once, so listeners must be idempotent.'],
        ex: 'Adding SMS receipts later meant one new listener, with no change to payment code.',
        trade: ['Loose coupling, but the flow is harder to follow ("who reacts to this event?"); document events and keep handlers small.']
      },
      trap: 'Emitting the event before the database commit: listeners act on a payment that then rolls back.'
    },
    {
      t: 'State: the object changes behaviour with its state',
      k: 'A traffic light: when red, "go" is refused; when green, it is allowed. The same button means different things in different states.',
      simple: [
        'When methods are full of "if status is X, else if status is Y", model each status as a state.',
        'Option 1 (classic State pattern): one class per state, each implementing the same actions.',
        'Option 2 (often simpler in TypeScript): a transition table: from state + event → next state.',
        'Invalid transitions are rejected in one place; tests list allowed and forbidden moves.',
        'Try the Vending machine and Payment state machine labs.'
      ],
      code: `type OrderStatus = 'CREATED' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
type OrderEvent = 'pay' | 'ship' | 'deliver' | 'cancel';

const TRANSITIONS: Record<OrderStatus, Partial<Record<OrderEvent, OrderStatus>>> = {
  CREATED: { pay: 'PAID', cancel: 'CANCELLED' },
  PAID: { ship: 'SHIPPED', cancel: 'CANCELLED' },
  SHIPPED: { deliver: 'DELIVERED' },
  DELIVERED: {},
  CANCELLED: {}
};

function nextStatus(current: OrderStatus, event: OrderEvent): OrderStatus {
  const next = TRANSITIONS[current][event];
  if (!next) {
    throw new Error('Cannot ' + event + ' an order that is ' + current);
  }
  return next;
}`,
      say: 'For anything with a lifecycle (orders, payments, refunds) I make the states and allowed transitions explicit, as a table or State classes, and enforce them in the database too with a conditional UPDATE so concurrent or late events cannot move it backwards.',
      trap: 'Status as a free string that any code can set to anything.'
    },
    {
      t: 'Command: turn a request into an object',
      k: 'A restaurant order slip. The waiter writes it down; the slip can wait in a queue, be handed to any cook, be cancelled, or be kept as a record.',
      simple: [
        'Wrap an action and its data into an object with an execute() method.',
        'Commands can be queued, retried, logged, scheduled or undone.',
        'Job queues (BullMQ jobs) and CQRS commands are this pattern.',
        'Give each command an id so executing it twice is safe.'
      ],
      code: `interface Command {
  id: string;
  execute(): Promise<void>;
}

class SendPayoutCommand implements Command {
  constructor(readonly id: string, private payoutId: string, private payouts: PayoutService) {}

  async execute(): Promise<void> {
    await this.payouts.send(this.payoutId, { idempotencyKey: this.id });
  }
}`,
      say: 'Command turns an action into data, which is what lets us queue it, retry it and audit it. Background jobs are commands; I give each one an id and make execute idempotent.',
      trap: 'Commands that capture live objects (like a DB transaction) and are executed later when those objects are gone.'
    },
    {
      t: 'Chain of responsibility: a pipeline of checks',
      k: 'Airport security: ID check, then bag scan, then body scan. Each station can stop you or wave you on to the next.',
      simple: [
        'A request passes through a list of handlers; each can handle it, change it, reject it, or pass it on.',
        'Express middleware is exactly this: auth, rate limit, validation, then the route.',
        'Great for fraud and validation rules: each rule is a small class, order is configurable.',
        'Make the order explicit and cheap checks first.'
      ],
      code: `type Check = (payment: PaymentRequest) => string | null; // returns a reason to reject, or null

const checks: Check[] = [
  p => (p.amountInPaise <= 0 ? 'Amount must be positive' : null),
  p => (p.amountInPaise > 10000000 ? 'Amount above single-payment limit' : null),
  p => (blockedCards.has(p.cardFingerprint) ? 'Card is blocked' : null)
];

function firstRejection(payment: PaymentRequest): string | null {
  for (const check of checks) {
    const reason = check(payment);
    if (reason) {
      return reason;
    }
  }
  return null;
}`,
      say: 'For validation and fraud rules I use a chain of small handlers, like middleware: each rule is independent and testable, the order is explicit, and adding a rule is adding a handler.',
      trap: 'Handlers that depend on hidden side effects of earlier handlers.'
    }
  ],
  qs: [
    ['Strategy vs State?', 'Both put variants behind an interface. In Strategy the client picks the algorithm; in State the object moves between states itself as events happen, and each state allows different actions.'],
    ['Where is Observer in Node?', 'EventEmitter in-process, and pub/sub (Kafka, SNS, Redis streams) across services. For must-not-lose events, publish through an outbox.'],
    ['How would you model a payment lifecycle?', 'An explicit set of states and allowed transitions (table or State classes), enforced in code and in SQL with UPDATE ... WHERE status IN (allowed previous), with event ids stored to make webhooks idempotent.'],
    ['What pattern is Express middleware?', 'Chain of responsibility: each middleware handles, rejects or passes the request to next().'],
    ['Why make background jobs Commands?', 'Because a job as an object with an id and data can be queued, retried, logged, scheduled and deduplicated.']
  ],
  res: [['Refactoring.Guru: Behavioral patterns', 'https://refactoring.guru/design-patterns/behavioral-patterns'], ['Node.js docs: Events', 'https://nodejs.org/api/events.html']]
});
