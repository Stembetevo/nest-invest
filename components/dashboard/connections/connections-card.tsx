"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BankPanel } from "./bank-panel"
import { StripePanel } from "./stripe-panel"

/** Stripe payouts and linked bank accounts in one place: one card, one set of controls. */
export function ConnectionsCard({ stripe, className }: { stripe: { connected: boolean; accountId?: string }; className?: string }) {
  return (
    <Tabs defaultValue="stripe" className={className}>
      <Card className="h-full">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mono-label text-[0.6rem] text-[var(--gold)]">Evidence</p>
              <CardTitle>Connected accounts</CardTitle>
            </div>
            <TabsList aria-label="Connection type" className="h-9">
              <TabsTrigger value="stripe" className="px-3">
                Stripe
              </TabsTrigger>
              <TabsTrigger value="bank" className="px-3">
                Bank
              </TabsTrigger>
            </TabsList>
          </div>
        </CardHeader>
        <CardContent>
          <TabsContent value="stripe">
            <StripePanel connected={stripe.connected} accountId={stripe.accountId} />
          </TabsContent>
          <TabsContent value="bank">
            <BankPanel />
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  )
}
