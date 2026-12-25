import { describe, expect, it } from "vitest";
import {
  hasPromUaCartListPayload,
  isPromUaCartItemsLimitReached,
  parsePromUaAddProductResponse,
  parsePromUaCartList,
  parsePromUaChangeQuantityResponse,
} from "./parsePromUaCart.js";

describe("parsePromUaCart", () => {
  it("reads add success cart id and price", () => {
    expect(
      parsePromUaAddProductResponse(
        {
          data: {
            cartAddProduct: {
              __typename: "CartAddProductSuccess",
              self: {
                cartList: {
                  carts: [
                    {
                      id: "c1",
                      items: [
                        {
                          id: "ci1",
                          productId: "9",
                          price: { unit: { selling: 1.5 } },
                        },
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
        "9",
      ),
    ).toEqual({
      kind: "success",
      cartId: "c1",
      cartItemId: "ci1",
      unitSellingPrice: 1.5,
    });
  });

  it("returns error for malformed add payload", () => {
    expect(parsePromUaAddProductResponse({}, "9")).toEqual({ kind: "error" });
    expect(parsePromUaAddProductResponse("not-json", "9")).toEqual({ kind: "error" });
  });

  it("maps not orderable", () => {
    expect(
      parsePromUaAddProductResponse(
        { data: { cartAddProduct: { __typename: "ProductNotOrderableError" } } },
        "9",
      ),
    ).toEqual({ kind: "notOrderable" });
  });

  it("detects cart items limit", () => {
    expect(
      isPromUaCartItemsLimitReached({
        data: { cartAddProduct: { __typename: "CartItemsLimitReachedError" } },
      }),
    ).toBe(true);
  });

  it("reads cart list items", () => {
    expect(
      parsePromUaCartList({
        data: {
          cartList: {
            carts: [
              {
                id: "c1",
                items: [
                  { id: "i1", productId: "9" },
                  { id: "i2", productId: 11 },
                ],
              },
            ],
          },
        },
      }).items,
    ).toEqual([
      { cartId: "c1", cartItemId: "i1", productId: "9" },
      { cartId: "c1", cartItemId: "i2", productId: "11" },
    ]);
  });

  it("reads cart list from context fallback", () => {
    const body = {
      data: {
        context: {
          cartList: {
            carts: [{ id: "c2", items: [{ id: "i3", productId: "5" }] }],
          },
        },
      },
    };
    expect(hasPromUaCartListPayload(body)).toBe(true);
    expect(parsePromUaCartList(body).items).toEqual([
      { cartId: "c2", cartItemId: "i3", productId: "5" },
    ]);
    expect(hasPromUaCartListPayload({ data: {} })).toBe(false);
  });

  it("treats empty carts and null cartList as a valid empty cart", () => {
    expect(
      hasPromUaCartListPayload({ data: { cartList: { carts: [] } } }),
    ).toBe(true);
    expect(parsePromUaCartList({ data: { cartList: { carts: [] } } }).items).toEqual(
      [],
    );
    expect(hasPromUaCartListPayload({ data: { cartList: null } })).toBe(true);
    expect(parsePromUaCartList({ data: { cartList: null } }).items).toEqual([]);
    expect(
      hasPromUaCartListPayload({ data: { context: { cartList: null } } }),
    ).toBe(true);
  });

  it("parses JSON string body and missing selling price", () => {
    expect(
      parsePromUaAddProductResponse(
        JSON.stringify({
          data: {
            cartAddProduct: {
              __typename: "CartAddProductSuccess",
              self: { cartList: { carts: [{ id: "c1", items: [{ productId: "9" }] }] } },
            },
          },
        }),
        "9",
      ),
    ).toEqual({
      kind: "success",
      cartId: "c1",
      cartItemId: null,
      unitSellingPrice: null,
    });
  });

  it("returns error for RequestedQuantitySet without clamp", () => {
    expect(
      parsePromUaChangeQuantityResponse(
        { data: { cartChangeProductQuantity: { __typename: "RequestedQuantitySet" } } },
        "9",
      ),
    ).toEqual({ kind: "set" });
  });

  it("reads recalculated quantity", () => {
    expect(
      parsePromUaChangeQuantityResponse(
        {
          data: {
            cartChangeProductQuantity: {
              __typename: "RequestedQuantityRecalculatedType",
              recalculatedReason: "EXCEEDS_AMOUNT_OF_PRODUCT_IN_STOCK",
              recalculatedQuantity: 12,
              self: {
                cartList: {
                  cart: {
                    items: [{ productId: "9", price: { unit: { selling: 2 } } }],
                  },
                },
              },
            },
          },
        },
        "9",
      ),
    ).toEqual({ kind: "recalculated", quantity: 12, unitSellingPrice: 2 });
  });
});
