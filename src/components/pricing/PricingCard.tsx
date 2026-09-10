import type { PricingPlanType } from '@/types/pricing';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/card';
import { Button } from '../ui/button';
import { ConfirmationDialog } from '../utils/ConfirmationDialog';

export default function PricingCard({ plan }: { plan: PricingPlanType }) {
  return (
    <Card className="border-none shadow-none rounded-lg w-full max-w-sm dark:bg-darker">
      <CardHeader className="text-left px-6 border-b">
        <h2 className="flex justify-between items-end font-semibold">
          <span>{plan.name}</span>
          {plan.icon}
        </h2>
        <p className="text-3xl font-bold text-gray-700 dark:text-gray-300">
          {plan.price}
          <small>/month</small>
        </p>
      </CardHeader>
      <CardContent className="grow pb-6 px-6">
        <ul className="mt-4 space-y-2">
          {plan.features.map((feature, index) => (
            <li key={index} className="text-gray-600 dark:text-gray-300">
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="bg-transparent">
        <ConfirmationDialog
          title="Confirm Plan Change"
          description={`Are you sure you want to switch to the ${plan.name} plan?`}
          confirmText="Yes, switch plan"
          cancelText="Cancel"
          isDangerous={plan.id === 'free'}
          onConfirm={() => console.log(plan.id)}
        >
          <Button className="w-full bg-dark hover:bg-slate-800 dark:bg-light dark:text-black cursor-pointer text-white py-5 px-4 rounded transition-colors">
            Choose Plan
          </Button>
        </ConfirmationDialog>
      </CardFooter>
    </Card>
  );
}
