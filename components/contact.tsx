"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function Contact() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setSuccess(null)
    setError(null)
    const form = event.currentTarget
    const formData = new FormData(form)
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    }
    try {
      const res = await fetch("/api/sendEmail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        setError("The message could not be sent. Please email me directly.")
      } else {
        setSuccess("Message sent.")
        form.reset()
      }
    } catch {
      setError("The message could not be sent. Please email me directly.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="border-t border-border px-5 py-16 sm:px-8 lg:px-12">
      <p className="font-note text-2xl text-muted-foreground">say hello</p>
      <h2 className="mt-2 font-display text-5xl text-foreground">Contact</h2>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
        I&apos;m based in Chandigarh, India. Email me about a role, a project, or a question, and I&apos;ll get back to you.
      </p>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <a className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href="mailto:rupeshmangalam.work@gmail.com">rupeshmangalam.work@gmail.com</a>
        <a className="inline-flex min-h-11 items-center" href="tel:+917696290139">(+91) 7696290139</a>
        <span className="inline-flex min-h-11 items-center text-muted-foreground">Chandigarh, India</span>
      </div>
      <form onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="name" name="name" placeholder="Name" required className="h-11" />
          <Input id="email" name="email" type="email" placeholder="Email" required className="h-11" />
        </div>
        <Input id="subject" name="subject" placeholder="Subject" required className="h-11" />
        <Textarea id="message" name="message" rows={5} placeholder="Message" required />
        <Button type="submit" className="h-11" disabled={loading}>
          {loading ? "Sending..." : "Send message"}
        </Button>
        {success && <p className="text-sm text-foreground">{success}</p>}
        {error && <p className="text-sm text-foreground">{error}</p>}
      </form>
    </section>
  )
}
