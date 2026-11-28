/** @odoo-module */

import { registry } from "@web/core/registry";
import { PaymentNeatClover } from "@pos_neatclover/app/payment_neatclover";

registry.category("pos_payment_providers").add("neatclover", PaymentNeatClover);
