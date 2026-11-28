/** @odoo-module */

import { patch } from "@web/core/utils/patch";
import { PosTicketPrinterPlugin } from "@point_of_sale/app/plugins/pos_ticket_printer_plugin";

/**
 * Odoo 19 used PrinterService.printHtml(el). Odoo 20 uses PosTicketPrinterPlugin
 * and printWithFallback({ iframe }). Keep the same Neat BT / desktop-WS branches.
 */
patch(PosTicketPrinterPlugin.prototype, {
    processCanvas(canvas) {
        return canvas.toDataURL("image/jpeg");
    },
    async printWithFallback(options = {}) {
        const { iframe } = options;
        if (window.isNeatPOSAndroidApp && window.useBluetoothPrinter && iframe) {
            const image = this.processCanvas(await this.generateImage(iframe));
            AndroidInterface.onBluetoothPrintReceipt(image);
            return { successful: true };
        } else if (
            window.desktop_ws &&
            window.is_printing_allowed_desktop_ws_map &&
            window.is_printing_allowed_desktop_ws_map[localStorage.getItem("neat_synced_device_code")] &&
            iframe
        ) {
            const image = this.processCanvas(await this.generateImage(iframe));
            if (window.desktop_ws_is_online && window.desktop_ws_send_print) {
                await window.desktop_ws_send_print(image);
            } else {
                window.desktop_ws.send(
                    JSON.stringify({ type: "message", msgType: "print", msgPayload: image })
                );
            }
            return { successful: true };
        }
        return await super.printWithFallback(...arguments);
    },
    async printWeb(iframe) {
        if (window.isNeatPOSAndroidApp && window.useBluetoothPrinter && iframe) {
            const image = this.processCanvas(await this.generateImage(iframe));
            AndroidInterface.onBluetoothPrintReceipt(image);
            return;
        } else if (
            window.desktop_ws &&
            window.is_printing_allowed_desktop_ws_map &&
            window.is_printing_allowed_desktop_ws_map[localStorage.getItem("neat_synced_device_code")] &&
            iframe
        ) {
            const image = this.processCanvas(await this.generateImage(iframe));
            if (window.desktop_ws_is_online && window.desktop_ws_send_print) {
                await window.desktop_ws_send_print(image);
            } else {
                window.desktop_ws.send(
                    JSON.stringify({ type: "message", msgType: "print", msgPayload: image })
                );
            }
            return;
        }
        return await super.printWeb(...arguments);
    },
});
