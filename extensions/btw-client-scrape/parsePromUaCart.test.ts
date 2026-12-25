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

  it("reads midas cart list products", () => {
    expect(
      parsePromUaCartList({
        status: "ok",
        error: null,
        carts: [
          {
            id: 1155006207,
            products: [
              { id: 1933531861, cartItemId: 2259921010, cartId: 1155006207 },
              { id: "11", cartItemId: "i2" },
            ],
          },
        ],
      }).items,
    ).toEqual([
      {
        cartId: "1155006207",
        cartItemId: "2259921010",
        productId: "1933531861",
      },
      { cartId: "1155006207", cartItemId: "i2", productId: "11" },
    ]);
  });

  it("treats empty midas carts as a valid empty cart", () => {
    const empty = { status: "ok", error: null, carts: [], products: [] };
    expect(hasPromUaCartListPayload(empty)).toBe(true);
    expect(parsePromUaCartList(empty).items).toEqual([]);
    expect(hasPromUaCartListPayload({ data: { cartList: { carts: [] } } })).toBe(
      false,
    );
    expect(hasPromUaCartListPayload({ status: "error", carts: [] })).toBe(false);
    expect(
      hasPromUaCartListPayload({
        status: "ok",
        error: { message: "boom" },
        carts: [],
      }),
    ).toBe(false);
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
