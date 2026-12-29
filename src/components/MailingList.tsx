// Mailchimp signup, unchanged for now. Replacing it with a self-hosted list is a later step.
export function MailingList() {
  return (
    <aside>
      <p>
        This blog rarely updates. Subscribe to get new posts by email or via <a href="/feed.xml">RSS</a>.
      </p>
      <form action="https://zhayitong.us6.list-manage.com/subscribe/post?u=b57d3ec382d73739279bb5c4a&id=f75b8ef793" method="post" target="_blank">
        <input type="email" name="EMAIL" placeholder="your@email.com" aria-label="Email" className="border px-2" required />
        {/* Honeypot: real people never fill this in. */}
        <div hidden>
          <input type="text" name="b_b57d3ec382d73739279bb5c4a_f75b8ef793" tabIndex={-1} defaultValue="" />
        </div>
        <button type="submit" className="border px-2" name="subscribe" value="Subscribe">
          Subscribe
        </button>
      </form>
    </aside>
  )
}
