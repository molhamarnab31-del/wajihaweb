import { Link } from "@tanstack/react-router";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ArrowUpLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type Faq = { id: string; question: string; answer: string };

export function FaqSection({ faqs, asH1 = false }: { faqs: Faq[]; asH1?: boolean }) {
  if (!faqs.length) return null;
  const Heading = asH1 ? "h1" : "h2";
  return (
    <section id="faq" className="container-x pt-16 md:pt-20">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-bold text-primary">الإمارات والوطن العربي</p>
          <Heading className="mt-2 text-3xl leading-snug font-bold md:text-5xl">
            الأسئلة الشائعة عن تصميم المواقع والمتاجر
          </Heading>
          <p className="mt-4 max-w-md leading-[1.75] text-muted-foreground">
            إجابات واضحة عن تكلفة ومدة تصميم المواقع والمتاجر الإلكترونية، بوابات الدفع في الإمارات،
            وتهيئة محركات البحث SEO والدعم الفني.
          </p>
          <Button asChild variant="hero" size="xl" className="mt-7">
            <Link to="/contact">
              اسألنا مباشرة <ArrowUpLeft />
            </Link>
          </Button>
        </div>

        <AccordionPrimitive.Root
          type="single"
          collapsible
          defaultValue={faqs[0].id}
          className="flex flex-col gap-3"
        >
          {faqs.map((f, i) => (
            <AccordionPrimitive.Item
              key={f.id}
              value={f.id}
              className="group overflow-hidden rounded-lg border border-border bg-card transition-colors data-[state=open]:border-primary/40 data-[state=open]:shadow-card"
            >
              <AccordionPrimitive.Header>
                <AccordionPrimitive.Trigger className="flex w-full cursor-pointer items-center gap-4 p-5 text-right font-semibold sm:p-6">
                  <span className="font-mono text-sm font-semibold text-muted-foreground tabular-nums transition-colors group-data-[state=open]:text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-base font-semibold sm:text-lg">{f.question}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border transition-all duration-300 group-data-[state=open]:rotate-45 group-data-[state=open]:border-primary group-data-[state=open]:bg-primary group-data-[state=open]:text-primary-foreground">
                    <Plus className="size-4" />
                  </span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="whitespace-pre-line px-5 pb-6 leading-[1.75] text-muted-foreground sm:px-6 sm:ps-[4.25rem]">
                  {f.answer}
                </p>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}
